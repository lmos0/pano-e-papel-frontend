import { err, ok, type Result } from '../shared/result';
import { openRequest, type Order, type OrderItem, type OrderRequest, type OrderStatus } from './orders';

// The transitions the studio makes in the panel. Each one is guarded by the state it starts from,
// as the API will do with `UPDATE … WHERE status = …`.

export type OrderTransitionError =
  'invalid_status' | 'missing_tracking' | 'shipment_exists' | 'no_open_request' | 'no_pending_refund';

export interface RequestDecision {
  readonly isApproved: boolean;
  readonly ownerNote: string;
  /** Returns only: whether the piece came back fit to sell. */
  readonly shouldRestock: boolean;
}

export interface DecidedRequest {
  readonly order: Order;
  /** Items whose quantities go back to stock. */
  readonly restockedItems: readonly OrderItem[];
}

const REQUIRED_STATUS_FOR_APPROVAL = {
  cancel: 'paid',
  return: 'delivered',
} as const satisfies Record<OrderRequest['kind'], OrderStatus>;

const STATUS_AFTER_APPROVAL = {
  cancel: 'cancelled',
  return: 'returned',
} as const satisfies Record<OrderRequest['kind'], OrderStatus>;

function moveTo(order: Order, status: OrderStatus, at: string): Order {
  return { ...order, status, history: [...order.history, { status, at, source: 'admin' }] };
}

export function startProduction(order: Order, at: string): Result<Order, OrderTransitionError> {
  if (order.status !== 'paid') return err('invalid_status');
  return ok(moveTo(order, 'inProduction', at));
}

/** Creating the shipment in Melhor Envio does not change the status; the label is printed next. */
export function attachShipment(order: Order, shipmentId: string): Result<Order, OrderTransitionError> {
  if (order.status !== 'inProduction') return err('invalid_status');
  if (order.shipmentId !== null) return err('shipment_exists');
  return ok({ ...order, shipmentId });
}

export function markShipped(
  order: Order,
  trackingCode: string,
  at: string,
): Result<Order, OrderTransitionError> {
  if (order.status !== 'inProduction') return err('invalid_status');
  const trimmed = trackingCode.trim();
  if (trimmed === '') return err('missing_tracking');
  return ok({ ...moveTo(order, 'shipped', at), trackingCode: trimmed });
}

export function markDelivered(order: Order, at: string): Result<Order, OrderTransitionError> {
  if (order.status !== 'shipped') return err('invalid_status');
  return ok(moveTo(order, 'delivered', at));
}

function decided(request: OrderRequest, decision: RequestDecision, at: string): OrderRequest {
  return {
    ...request,
    status: decision.isApproved ? 'approved' : 'rejected',
    ownerNote: decision.ownerNote.trim(),
    shouldRestock: decision.isApproved && (request.kind === 'cancel' || decision.shouldRestock),
    decidedAt: at,
  };
}

export function decideRequest(
  order: Order,
  decision: RequestDecision,
  at: string,
): Result<DecidedRequest, OrderTransitionError> {
  const request = openRequest(order);
  if (request === null) return err('no_open_request');
  const decidedRequest = decided(request, decision, at);
  const requests = order.requests.map((candidate) =>
    candidate.id === request.id ? decidedRequest : candidate,
  );
  if (!decision.isApproved) return ok({ order: { ...order, requests }, restockedItems: [] });

  if (order.status !== REQUIRED_STATUS_FOR_APPROVAL[request.kind]) return err('invalid_status');
  const approved: Order = {
    ...moveTo(order, STATUS_AFTER_APPROVAL[request.kind], at),
    requests,
    refundStatus: 'pending',
  };
  return ok({ order: approved, restockedItems: decidedRequest.shouldRestock ? order.items : [] });
}

/** The refund is made by hand in AbacatePay; the panel only records that it is done (RF-45). */
export function completeRefund(order: Order): Result<Order, OrderTransitionError> {
  if (order.refundStatus !== 'pending') return err('no_pending_refund');
  return ok({ ...order, refundStatus: 'done' });
}
