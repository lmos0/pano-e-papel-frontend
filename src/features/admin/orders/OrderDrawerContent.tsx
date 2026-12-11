import type { AdminProduct } from '../../../domain/adminProduct';
import { whatsAppLink } from '../../../domain/contact';
import { formatRelativeDateTime } from '../../../domain/dates';
import { openRequest, type Order } from '../../../domain/orders';
import { Icon } from '../../../ui/icons/Icon';
import { DrawerHeader } from '../common/DrawerHeader';
import { OrderStatusChip } from '../common/OrderStatusChip';
import type { OrderActions } from './orderActions';
import { OrderCustomerSection } from './OrderCustomerSection';
import { OrderHistory } from './OrderHistory';
import { OrderItemsSection } from './OrderItemsSection';
import { OrderNextStep } from './OrderNextStep';
import { OrderProgress } from './OrderProgress';
import { OrderRequestPanel } from './OrderRequestPanel';
import { RefundNotice } from './RefundNotice';

interface OrderDrawerContentProps {
  readonly order: Order;
  readonly now: Date;
  readonly titleId: string;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly actions: OrderActions;
  readonly onClose: () => void;
  readonly onNotice: (message: string) => void;
}

export function OrderDrawerContent({
  order,
  now,
  titleId,
  findProduct,
  actions,
  onClose,
  onNotice,
}: OrderDrawerContentProps) {
  const request = openRequest(order);
  const chatUrl = whatsAppLink(order.phone);

  return (
    <>
      <DrawerHeader eyebrow="pedido" title={order.id} titleId={titleId} onClose={onClose}>
        <p className="gaveta-meta">
          {formatRelativeDateTime(order.date, now)} · <OrderStatusChip status={order.status} />
        </p>
      </DrawerHeader>
      <div className="gaveta-corpo">
        {request !== null && (
          <OrderRequestPanel
            key={request.id}
            request={request}
            now={now}
            onDecide={(decision) => {
              actions.decideRequest(order, decision);
            }}
          />
        )}
        <RefundNotice order={order} onComplete={actions.completeRefund} />

        <OrderItemsSection order={order} findProduct={findProduct} />

        {order.customerNote !== '' && (
          <section className="bloco recado">
            <h3>Recado do cliente</h3>
            <p className="mao">{order.customerNote}</p>
          </section>
        )}

        <OrderCustomerSection order={order} now={now} />

        <section className="bloco">
          <h3>Andamento</h3>
          <OrderProgress status={order.status} />
          <OrderNextStep
            key={order.status}
            order={order}
            actions={actions}
            hasOpenRequest={request !== null}
            onNotice={onNotice}
          />
        </section>

        <section className="bloco">
          <h3>Histórico</h3>
          <OrderHistory order={order} now={now} />
        </section>
      </div>
      <footer className="gaveta-pe">
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            onNotice('Protótipo: abriria a versão para impressão do pedido.');
          }}
        >
          <Icon name="print" /> Imprimir
        </button>
        {chatUrl !== null && (
          <a className="btn btn-claro" href={chatUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" /> Chamar no WhatsApp
          </a>
        )}
      </footer>
    </>
  );
}
