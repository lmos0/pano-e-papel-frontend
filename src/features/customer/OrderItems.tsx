import type { CustomerOrder, CustomerOrderItem, CustomerShippingAddress } from '../../domain/customerOrders';
import { formatMoney, multiplyCents } from '../../domain/money';

function formatAddress(address: CustomerShippingAddress): string {
  const complement =
    address.complement === null || address.complement === '' ? '' : `, ${address.complement}`;
  return `${address.street}, ${address.number}${complement} · ${address.district} · ${address.city}/${address.uf} · CEP ${address.cep}`;
}

function ItemCustomization({ item }: { readonly item: CustomerOrderItem }) {
  if (item.customization.length === 0) return null;
  return (
    <ul className="cliente-pers">
      {item.customization.map((entry) => (
        <li key={entry.label}>
          {entry.label}: {entry.value}
        </li>
      ))}
    </ul>
  );
}

interface OrderItemsProps {
  readonly order: CustomerOrder;
}

/** What was bought, with personalization, values and the delivery address (RF-22). */
export function OrderItems({ order }: OrderItemsProps) {
  return (
    <section className="cliente-bloco" aria-labelledby="cliente-itens-titulo">
      <h2 id="cliente-itens-titulo">Peças do pedido</h2>
      <ul className="cliente-itens">
        {order.items.map((item, itemIndex) => (
          // Lines have no id of their own (two can be the same piece with different personalization);
          // the list is read-only and never reordered, so the position is a stable key.
          <li key={itemIndex}>
            <div>
              <p className="sacola-nome">
                {item.quantity}× {item.name}
              </p>
              <ItemCustomization item={item} />
            </div>
            <span className="sacola-preco">
              {formatMoney(multiplyCents(item.unitPriceCents, item.quantity))}
            </span>
          </li>
        ))}
      </ul>
      <div className="checkout-resumo">
        <div className="sacola-linha">
          <span>Subtotal</span>
          <span>{formatMoney(order.subtotalCents)}</span>
        </div>
        <div className="sacola-linha">
          <span>Frete</span>
          <span>{formatMoney(order.shippingCents)}</span>
        </div>
        <div className="sacola-linha checkout-total">
          <span>Total</span>
          <strong>{formatMoney(order.totalCents)}</strong>
        </div>
      </div>
      <p className="cliente-endereco">
        <span className="card-cat">entrega em</span>
        {formatAddress(order.shippingAddress)}
      </p>
    </section>
  );
}
