import { progressStepIndex } from '../../domain/customerOrders';
import { ORDER_PROGRESS, type OrderStatus } from '../../domain/orders';
import { classNames } from '../../ui/classNames';
import { ORDER_STATUS_COPY } from './customerCopy';
import { CustomerNotice } from './CustomerNotice';

interface OrderProgressProps {
  readonly status: OrderStatus;
}

/** paid → in production → shipped → delivered; the states outside that path become a note. */
export function OrderProgress({ status }: OrderProgressProps) {
  const currentStep = progressStepIndex(status);
  const { label, notice } = ORDER_STATUS_COPY[status];

  if (currentStep === null) {
    return (
      <CustomerNotice label={label.toLowerCase()}>
        <p>{notice}</p>
      </CustomerNotice>
    );
  }

  return (
    <ol className="cliente-etapas" aria-label="Andamento do pedido">
      {ORDER_PROGRESS.map((step, stepIndex) => (
        <li
          key={step}
          className={classNames(stepIndex <= currentStep && 'feita', stepIndex === currentStep && 'atual')}
          aria-current={stepIndex === currentStep ? 'step' : undefined}
        >
          <span className="cliente-etapa-marca" aria-hidden="true"></span>
          {ORDER_STATUS_COPY[step].label}
        </li>
      ))}
    </ol>
  );
}
