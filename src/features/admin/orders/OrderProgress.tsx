import { ORDER_PROGRESS, type OrderStatus } from '../../../domain/orders';
import { classNames } from '../../../ui/classNames';
import { ORDER_STATUS_PRESENTATION } from '../statusLabels';

interface OrderProgressProps {
  readonly status: OrderStatus;
}

export function OrderProgress({ status }: OrderProgressProps) {
  if (status === 'cancelled') return <p className="aviso-cancelado">Este pedido foi cancelado.</p>;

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
