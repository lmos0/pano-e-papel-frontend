import { formatMoney } from '../../../domain/money';
import { orderTotal, type Order } from '../../../domain/orders';
import { Icon } from '../../../ui/icons/Icon';

interface RefundNoticeProps {
  readonly order: Order;
  readonly onComplete: (order: Order) => void;
}

/** The refund is made by hand in AbacatePay until its API offers it (RF-45). */
export function RefundNotice({ order, onComplete }: RefundNoticeProps) {
  if (order.refundStatus === 'none') return null;
  if (order.refundStatus === 'done') {
    return (
      <p className="aviso aviso-ok">
        <Icon name="check" /> Estorno de {formatMoney(orderTotal(order))} concluído.
      </p>
    );
  }
  return (
    <section className="aviso aviso-pendente" aria-label="Estorno pendente">
      <p>
        <strong>Estorno pendente.</strong> Devolva {formatMoney(orderTotal(order))} pelo painel da AbacatePay
        e marque aqui quando terminar.
      </p>
      <button
        type="button"
        className="btn btn-claro"
        onClick={() => {
          onComplete(order);
        }}
      >
        <Icon name="check" /> Marcar estorno como concluído
      </button>
    </section>
  );
}
