import type { OrderStatus } from '../../../domain/orders';
import { ORDER_STATUS_PRESENTATION } from '../statusLabels';

interface OrderStatusChipProps {
  readonly status: OrderStatus;
}

export function OrderStatusChip({ status }: OrderStatusChipProps) {
  const { label, chipClass } = ORDER_STATUS_PRESENTATION[status];
  return <span className={`chip ${chipClass}`}>{label}</span>;
}
