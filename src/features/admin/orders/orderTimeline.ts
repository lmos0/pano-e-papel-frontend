import type { Order, OrderRequest } from '../../../domain/orders';
import {
  ORDER_EVENT_LABELS,
  ORDER_EVENT_SOURCE_LABELS,
  REQUEST_KIND_LABELS,
  REQUEST_STATUS_LABELS,
} from '../statusLabels';

export interface TimelineEntry {
  readonly key: string;
  readonly at: string;
  readonly label: string;
  /** Who did it, or the text the customer or the studio wrote. */
  readonly detail: string;
}

function requestEntries(request: OrderRequest): readonly TimelineEntry[] {
  const { noun } = REQUEST_KIND_LABELS[request.kind];
  const asked: TimelineEntry = {
    key: `${request.id}-asked`,
    at: request.createdAt,
    label: `Cliente pediu ${noun}`,
    detail: `“${request.reason}”`,
  };
  if (request.decidedAt === null) return [asked];
  const decided: TimelineEntry = {
    key: `${request.id}-decided`,
    at: request.decidedAt,
    label: `Pedido de ${noun} ${REQUEST_STATUS_LABELS[request.status]}`,
    detail: request.ownerNote === '' ? 'sem observação' : `“${request.ownerNote}”`,
  };
  return [asked, decided];
}

/** Status changes (order_events) and request decisions, oldest first (RF-41). */
export function orderTimeline(order: Order): readonly TimelineEntry[] {
  const events = order.history.map((event, index) => ({
    key: `event-${index}`,
    at: event.at,
    label: ORDER_EVENT_LABELS[event.status],
    detail: ORDER_EVENT_SOURCE_LABELS[event.source],
  }));
  return [...events, ...order.requests.flatMap(requestEntries)].toSorted(
    (first, second) => new Date(first.at).getTime() - new Date(second.at).getTime(),
  );
}
