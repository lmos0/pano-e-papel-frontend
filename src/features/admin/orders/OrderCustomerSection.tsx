import { formatDaysUntil, formatLongDate } from '../../../domain/dates';
import { isOpenForProduction, type Order } from '../../../domain/orders';

interface OrderCustomerSectionProps {
  readonly order: Order;
  readonly now: Date;
}

/** "17 dez 2026 (em 6 dias)" while the order still has to leave; just the date afterwards. */
function shipByLabel(order: Order, now: Date): string {
  if (order.shipBy === null) return 'depois do pagamento';
  const date = formatLongDate(order.shipBy);
  if (!isOpenForProduction(order)) return date;
  return `${date} (${formatDaysUntil(order.shipBy, now)})`;
}

export function OrderCustomerSection({ order, now }: OrderCustomerSectionProps) {
  return (
    <section className="bloco">
      <h3>Cliente e entrega</h3>
      <dl className="dados">
        <div>
          <dt>Nome</dt>
          <dd>{order.customerName}</dd>
        </div>
        <div>
          <dt>E-mail</dt>
          <dd>{order.email}</dd>
        </div>
        <div>
          <dt>Telefone</dt>
          <dd>{order.phone === '' ? '—' : order.phone}</dd>
        </div>
        <div>
          <dt>Pagamento</dt>
          <dd>{order.paymentMethod}</dd>
        </div>
        <div className="dados-largo">
          <dt>Endereço</dt>
          <dd>
            {order.address}
            <br />
            {order.city}
            {order.postalCode !== '' && ` · CEP ${order.postalCode}`}
          </dd>
        </div>
        <div>
          <dt>Previsão de envio</dt>
          <dd>{shipByLabel(order, now)}</dd>
        </div>
        <div>
          <dt>Rastreio</dt>
          <dd>{order.trackingCode ?? '—'}</dd>
        </div>
      </dl>
    </section>
  );
}
