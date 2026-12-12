import type { AdminProduct } from '../../../domain/adminProduct';
import type { QueuedPiece } from '../../../domain/orders';
import { OrderStatusChip } from '../common/OrderStatusChip';
import { ProductThumb } from '../common/ProductThumb';
import { VIEW_CONFIG } from '../adminViews';

const VISIBLE_PIECES = 6;

interface ProductionQueueProps {
  readonly queue: readonly QueuedPiece[];
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly onOrderOpen: (orderId: string) => void;
}

export function ProductionQueue({ queue, findProduct, onOrderOpen }: ProductionQueueProps) {
  if (queue.length === 0) return <p className="vazio">Nada na fila. Hora de um café ☕</p>;

  const hiddenCount = queue.length - VISIBLE_PIECES;
  return (
    <>
      <ul className="fila">
        {queue.slice(0, VISIBLE_PIECES).map(({ order, item }) => (
          <li key={`${order.id}|${item.productId}|${item.note}`}>
            <ProductThumb product={findProduct(item.productId)} />
            <div className="fila-txt">
              <p className="fila-nome">
                {item.quantity}× {item.name}
              </p>
              {item.note !== '' && <p className="nota mao">“{item.note}”</p>}
              <p className="fila-meta">
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    onOrderOpen(order.id);
                  }}
                >
                  {order.id}
                </button>{' '}
                · {order.customerName} · <OrderStatusChip status={order.status} />
              </p>
            </div>
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <p className="mais-itens">
          <a className="link" href={VIEW_CONFIG.orders.hash}>
            + {hiddenCount} peças
          </a>
        </p>
      )}
    </>
  );
}
