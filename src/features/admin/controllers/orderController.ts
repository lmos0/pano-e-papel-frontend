import {
  attachShipment,
  completeRefund,
  decideRequest,
  markDelivered,
  markShipped,
  startProduction,
  type OrderTransitionError,
  type RequestDecision,
} from '../../../domain/orderWorkflow';
import { firstName, openRequest, type Order, type OrderItem } from '../../../domain/orders';
import { ok, type Result } from '../../../shared/result';
import { REQUEST_KIND_LABELS } from '../statusLabels';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

export interface OrderController {
  readonly open: (orderId: string) => void;
  readonly startProduction: (order: Order) => void;
  readonly createShipment: (order: Order) => void;
  /** Returns false when the order did not move, so the form keeps what was typed. */
  readonly markShipped: (order: Order, trackingCode: string) => boolean;
  readonly markDelivered: (order: Order) => void;
  readonly decideRequest: (order: Order, decision: RequestDecision) => void;
  readonly completeRefund: (order: Order) => void;
  readonly export: () => void;
}

const TRANSITION_ERROR_MESSAGES = {
  invalid_status: 'O pedido mudou de status enquanto isso. Confira o andamento e tente de novo.',
  missing_tracking: 'Informe o código de rastreio para marcar o pedido como enviado.',
  shipment_exists: 'O envio deste pedido já foi criado no Melhor Envio.',
  no_open_request: 'Este pedido não tem solicitação aguardando decisão.',
  no_pending_refund: 'Este pedido não tem estorno pendente.',
} as const satisfies Record<OrderTransitionError, string>;

function decisionMessage(order: Order, decision: RequestDecision): string {
  const request = openRequest(order);
  if (request === null) return 'Solicitação decidida.';
  const labels = REQUEST_KIND_LABELS[request.kind];
  if (!decision.isApproved) {
    return `Pedido de ${labels.noun} recusado. ${firstName(order.customerName)} recebe sua observação por e-mail.`;
  }
  return `${labels.approvedNotice}. Faça o estorno na AbacatePay e marque aqui quando terminar.`;
}

function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function createOrderController({
  dispatch,
  overlays,
  services,
  notify,
}: ControllerDependencies): OrderController {
  const { gateway } = services;
  const nowIso = () => services.clock.now().toISOString();

  function applyLocal(
    result: Result<Order, OrderTransitionError>,
    successMessage: string,
    restockedItems: readonly OrderItem[] = [],
  ): boolean {
    if (!result.ok) {
      notify(TRANSITION_ERROR_MESSAGES[result.error]);
      return false;
    }
    dispatch({ scope: 'orders', type: 'orderUpdated', order: result.value, restockedItems });
    notify(successMessage);
    return true;
  }

  function applyRemote(
    operation: Promise<Order>,
    successMessage: string,
    errorFallback: string,
    restockedItems: readonly OrderItem[] = [],
  ): void {
    runGatewayAction(
      operation,
      (updatedOrder) => {
        dispatch({ scope: 'orders', type: 'orderUpdated', order: updatedOrder, restockedItems });
        notify(successMessage);
      },
      notify,
      errorFallback,
    );
  }

  return {
    open: (orderId) => {
      overlays.openDrawer({ kind: 'order', orderId });
    },

    startProduction: (order) => {
      const success = `Pedido ${order.id} em produção. ${firstName(order.customerName)} recebe um e-mail avisando.`;
      if (gateway !== undefined) {
        applyRemote(gateway.startProduction(order), success, 'Não foi possível iniciar a produção.');
        return;
      }
      applyLocal(startProduction(order, nowIso()), success);
    },

    createShipment: (order) => {
      if (gateway !== undefined) {
        applyRemote(
          gateway.createShipment(order),
          `Envio do pedido ${order.id} criado no Melhor Envio. Imprima a etiqueta e informe o rastreio.`,
          'Não foi possível criar o envio no Melhor Envio.',
        );
        return;
      }
      const shipmentId = `ME-${services.idGenerator.uniqueSuffix().toUpperCase()}`;
      applyLocal(
        attachShipment(order, shipmentId),
        `Protótipo: envio ${shipmentId} criado no Melhor Envio. Imprima a etiqueta e informe o rastreio.`,
      );
    },

    markShipped: (order, trackingCode) => {
      const trimmed = trackingCode.trim();
      if (trimmed === '') {
        notify(TRANSITION_ERROR_MESSAGES.missing_tracking);
        return false;
      }
      const success = `Pedido ${order.id} enviado. ${firstName(order.customerName)} recebe o rastreio por e-mail.`;
      if (gateway !== undefined) {
        applyRemote(gateway.markShipped(order, trimmed), success, 'Não foi possível marcar como enviado.');
        return true;
      }
      return applyLocal(markShipped(order, trimmed, nowIso()), success);
    },

    markDelivered: (order) => {
      const success = `Pedido ${order.id} marcado como entregue.`;
      if (gateway !== undefined) {
        applyRemote(gateway.markDelivered(order), success, 'Não foi possível marcar como entregue.');
        return;
      }
      applyLocal(markDelivered(order, nowIso()), success);
    },

    decideRequest: (order, decision) => {
      const request = openRequest(order);
      if (request === null) {
        notify(TRANSITION_ERROR_MESSAGES.no_open_request);
        return;
      }
      const success = decisionMessage(order, decision);
      if (gateway !== undefined) {
        const restocked =
          decision.isApproved && (request.kind === 'cancel' || decision.shouldRestock) ? order.items : [];
        applyRemote(
          gateway.decideOrderRequest(order, request.id, decision),
          success,
          'Não foi possível registrar a decisão.',
          restocked,
        );
        return;
      }
      const result = decideRequest(order, decision, nowIso());
      if (!result.ok) {
        notify(TRANSITION_ERROR_MESSAGES[result.error]);
        return;
      }
      applyLocal(ok(result.value.order), success, result.value.restockedItems);
    },

    completeRefund: (order) => {
      const success = `Estorno do pedido ${order.id} marcado como concluído.`;
      if (gateway !== undefined) {
        applyRemote(gateway.completeRefund(order), success, 'Não foi possível concluir o estorno.');
        return;
      }
      applyLocal(completeRefund(order), success);
    },

    export: () => {
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.exportOrdersCsv(),
          (csv) => {
            downloadCsvFile(csv, 'pedidos-panoepapel.csv');
            notify('Planilha de pedidos exportada.');
          },
          notify,
          'Não foi possível exportar os pedidos.',
        );
        return;
      }
      notify('Protótipo: baixaria a planilha dos pedidos filtrados.');
    },
  };
}
