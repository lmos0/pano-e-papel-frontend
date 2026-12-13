import { useState, type ComponentType, type SubmitEvent } from 'react';
import type { Order, OrderStatus } from '../../../domain/orders';
import { Icon } from '../../../ui/icons/Icon';
import type { OrderActions } from './orderActions';

interface StepProps {
  readonly order: Order;
  readonly actions: OrderActions;
  readonly hasOpenRequest: boolean;
  readonly onNotice: (message: string) => void;
}

function StartProductionStep({ order, actions, hasOpenRequest }: StepProps) {
  return (
    <div className="proximo-passo">
      <p className="ajuda">
        {hasOpenRequest
          ? 'Decida o pedido de cancelamento antes de começar: depois que a produção começa, o cliente não pode mais cancelar.'
          : 'Pagamento confirmado. Ao iniciar, o cliente recebe um e-mail e o pedido não pode mais ser cancelado.'}
      </p>
      <button
        type="button"
        className="btn btn-primario"
        disabled={hasOpenRequest}
        onClick={() => {
          actions.startProduction(order);
        }}
      >
        <Icon name="check" /> Iniciar produção
      </button>
    </div>
  );
}

function ShipmentStatus({ order, actions, onNotice }: StepProps) {
  if (order.shipmentId === null) {
    return (
      <div className="proximo-passo">
        <p className="ajuda">
          Crie o envio no Melhor Envio com o serviço que o cliente escolheu ({order.shippingMethod}) e imprima
          a etiqueta.
        </p>
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            actions.createShipment(order);
          }}
        >
          <Icon name="truck" /> Criar envio no Melhor Envio
        </button>
      </div>
    );
  }
  return (
    <p className="envio-criado">
      <Icon name="truck" /> Envio <strong>{order.shipmentId}</strong> criado no Melhor Envio ·{' '}
      <button
        type="button"
        className="link"
        onClick={() => {
          onNotice('A impressão da etiqueta do Melhor Envio ainda não está disponível por aqui.');
        }}
      >
        imprimir etiqueta
      </button>
    </p>
  );
}

function ShipStep(props: StepProps) {
  const { order, actions } = props;
  const [trackingCode, setTrackingCode] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actions.markShipped(order, trackingCode)) setTrackingCode('');
  }

  return (
    <>
      <ShipmentStatus {...props} />
      <form className="form-status" noValidate onSubmit={handleSubmit}>
        <label className="campo">
          <span>Código de rastreio</span>
          <input
            name="trackingCode"
            placeholder="Ex.: QB123456789BR"
            autoComplete="off"
            value={trackingCode}
            onChange={(event) => {
              setTrackingCode(event.target.value);
            }}
          />
        </label>
        <p className="ajuda">O cliente recebe o rastreio por e-mail.</p>
        <button className="btn btn-primario" type="submit">
          Marcar como enviado
        </button>
      </form>
    </>
  );
}

function DeliverStep({ order, actions }: StepProps) {
  return (
    <div className="proximo-passo">
      <p className="ajuda">
        Rastreio <strong>{order.trackingCode ?? '—'}</strong>. Quando o pedido chegar, marque como entregue.
      </p>
      <button
        type="button"
        className="btn btn-primario"
        onClick={() => {
          actions.markDelivered(order);
        }}
      >
        <Icon name="check" /> Marcar como entregue
      </button>
    </div>
  );
}

/** Each status offers the one action that moves it forward; the others only show the progress. */
const NEXT_STEPS = {
  pendingPayment: null,
  paid: StartProductionStep,
  inProduction: ShipStep,
  shipped: DeliverStep,
  delivered: null,
  expired: null,
  cancelled: null,
  returned: null,
} as const satisfies Record<OrderStatus, ComponentType<StepProps> | null>;

export function OrderNextStep(props: StepProps) {
  const Step = NEXT_STEPS[props.order.status];
  if (Step === null) return null;
  return <Step {...props} />;
}
