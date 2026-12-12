import type { AdminProduct } from '../../../domain/adminProduct';
import { formatRelativeDateTime } from '../../../domain/dates';
import { formatMoney } from '../../../domain/money';
import { openRequest, orderPieceCount, orderTotal, type Order } from '../../../domain/orders';
import { pluralize } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';
import { OrderStatusChip } from '../common/OrderStatusChip';
import { ProductThumb } from '../common/ProductThumb';
import { REQUEST_KIND_LABELS } from '../statusLabels';

const MAX_THUMBS_PER_ROW = 3;

interface OrderRowProps {
  readonly order: Order;
  readonly now: Date;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly onOpen: (orderId: string) => void;
}

export function OrderRow({ order, now, findProduct, onOpen }: OrderRowProps) {
  const request = openRequest(order);
  return (
    <tr className="linha-clicavel">
      <td>
        {/* The button stretches over the whole row (see .linha-abrir), so mouse and keyboard both work. */}
        <button
          type="button"
          className="linha-abrir"
          aria-label={`Abrir pedido ${order.id}`}
          onClick={() => {
            onOpen(order.id);
          }}
        >
          {order.id}
        </button>
      </td>
      <td>
        <span className="cel-2">
          <span>{order.customerName}</span>
          <small>{order.city}</small>
        </span>
      </td>
      <td className="nowrap">{formatRelativeDateTime(order.date, now)}</td>
      <td>
        <span className="pilha">
          {order.items.slice(0, MAX_THUMBS_PER_ROW).map((item) => (
            <ProductThumb
              key={`${item.productId}|${item.note}`}
              product={findProduct(item.productId)}
              isSmall
            />
          ))}
        </span>
        <small className="pilha-txt">{pluralize(orderPieceCount(order), 'peça', 'peças')}</small>
      </td>
      <td className="num nowrap">{formatMoney(orderTotal(order))}</td>
      <td>
        <span className="cel-status">
          <OrderStatusChip status={order.status} />
          {request !== null && (
            <span className="chip chip-alerta">pediu {REQUEST_KIND_LABELS[request.kind].noun}</span>
          )}
          {order.refundStatus === 'pending' && <span className="chip chip-alerta">estorno pendente</span>}
        </span>
      </td>
      <td className="seta">
        <Icon name="chevronRight" />
      </td>
    </tr>
  );
}
