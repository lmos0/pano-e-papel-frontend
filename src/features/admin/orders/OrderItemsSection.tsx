import type { AdminProduct } from '../../../domain/adminProduct';
import { formatMoney } from '../../../domain/money';
import { itemTotal, orderSubtotal, orderTotal, type Order } from '../../../domain/orders';
import { ProductThumb } from '../common/ProductThumb';

interface OrderItemsSectionProps {
  readonly order: Order;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
}

export function OrderItemsSection({ order, findProduct }: OrderItemsSectionProps) {
  return (
    <section className="bloco">
      <h3>Itens</h3>
      <ul className="itens">
        {order.items.map((item) => (
          <li key={`${item.productId}|${item.note}`}>
            <ProductThumb product={findProduct(item.productId)} />
            <div>
              <p className="item-nome">{item.name}</p>
              {item.note !== '' && (
                <p className="nota">
                  <span>Personalização</span>
                  <span className="mao">{item.note}</span>
                </p>
              )}
              <small>
                {item.quantity} × {formatMoney(item.unitPriceCents)}
              </small>
            </div>
            <strong>{formatMoney(itemTotal(item))}</strong>
          </li>
        ))}
      </ul>
      <dl className="resumo">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatMoney(orderSubtotal(order))}</dd>
        </div>
        <div>
          <dt>Frete · {order.shippingMethod}</dt>
          <dd>{order.shippingCents > 0 ? formatMoney(order.shippingCents) : 'grátis'}</dd>
        </div>
        <div className="resumo-total">
          <dt>Total</dt>
          <dd>{formatMoney(orderTotal(order))}</dd>
        </div>
      </dl>
    </section>
  );
}
