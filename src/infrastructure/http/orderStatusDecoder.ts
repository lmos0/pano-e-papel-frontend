import type { OrderStatus } from '../../domain/orders';
import { oneOf, type Decoder } from '../storage/decoders';

const BACKEND_ORDER_STATUSES = [
  'pending_payment',
  'paid',
  'in_production',
  'expired',
  'shipped',
  'delivered',
  'canceled',
  'returned',
] as const;

type BackendOrderStatus = (typeof BACKEND_ORDER_STATUSES)[number];

const ORDER_STATUS_MAP = {
  pending_payment: 'pendingPayment',
  paid: 'paid',
  in_production: 'inProduction',
  expired: 'expired',
  shipped: 'shipped',
  delivered: 'delivered',
  canceled: 'cancelled',
  returned: 'returned',
} as const satisfies Record<BackendOrderStatus, OrderStatus>;

const backendStatusDecoder = oneOf(BACKEND_ORDER_STATUSES);

/** The backend spells statuses in snake_case; the front end's domain uses its own names. */
export const orderStatusDecoder: Decoder<OrderStatus> = (input, path) =>
  ORDER_STATUS_MAP[backendStatusDecoder(input, path)];
