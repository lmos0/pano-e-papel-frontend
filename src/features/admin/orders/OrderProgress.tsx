import { ORDER_PROGRESS, type OrderStatus } from '../../../domain/orders';
import { classNames } from '../../../ui/classNames';
import { ORDER_STATUS_PRESENTATION } from '../statusLabels';

interface OrderProgressProps {
  readonly status: OrderStatus;
}

/** States that leave the happy path, with what the studio needs to know about them. */
const OFF_PATH_NOTICES: Partial<Record<OrderStatus, string>> = {
  pendingPayment:
    'Aguardando o pagamento. Se não for pago em 30 minutos, o pedido expira e devolve o estoque.',
  expired: 'O pagamento não chegou em 30 minutos e o pedido expirou. O estoque e a vaga já voltaram.',
  cancelled: 'Este pedido foi cancelado.',
  returned: 'Este pedido foi devolvido.',
};

export function OrderProgress({ status }: OrderProgressProps) {
  const notice = OFF_PATH_NOTICES[status];
  if (notice !== undefined) return <p className="aviso-cancelado">{notice}</p>;

  const currentStep = ORDER_PROGRESS.indexOf(status);
  return (
    <ol className="etapas">
      {ORDER_PROGRESS.map((step, stepIndex) => (
        <li
          key={step}
          className={classNames(stepIndex <= currentStep && 'feita', stepIndex === currentStep && 'atual')}
          aria-current={stepIndex === currentStep ? 'step' : undefined}
        >
          <span></span>
          {ORDER_STATUS_PRESENTATION[step].label}
        </li>
      ))}
    </ol>
  );
}
