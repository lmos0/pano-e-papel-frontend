import { formatRelativeDateTime } from '../../../domain/dates';
import type { Order } from '../../../domain/orders';
import { orderTimeline } from './orderTimeline';

interface OrderHistoryProps {
  readonly order: Order;
  readonly now: Date;
}

export function OrderHistory({ order, now }: OrderHistoryProps) {
  return (
    <ol className="linha-tempo">
      {orderTimeline(order).map((entry) => (
        <li key={entry.key}>
          <time dateTime={entry.at}>{formatRelativeDateTime(entry.at, now)}</time>
          <span>
            <strong>{entry.label}</strong>
            <small>{entry.detail}</small>
          </span>
        </li>
      ))}
    </ol>
  );
}
