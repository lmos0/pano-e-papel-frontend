import { normalizeForSearch } from '../shared/text';
import { compareMostRecentFirst, isSameMonth } from './dates';
import { addCents, multiplyCents, sumCents, type Cents } from './money';

/** The eight states of the order state machine (see the data model). */
export const ORDER_STATUSES = [
  'pendingPayment',
  'paid',
  'inProduction',
  'shipped',
  'delivered',
  'expired',
  'cancelled',
  'returned',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** The happy path after payment; the other states leave it. */
export const ORDER_PROGRESS: readonly OrderStatus[] = ['paid', 'inProduction', 'shipped', 'delivered'];

/** Tabs of the order list (RF-39): orders awaiting payment or expired only show under "all". */
export const ORDER_LIST_FILTERS = [
  'all',
  'paid',
  'inProduction',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
] as const;
export type OrderStatusFilter = (typeof ORDER_LIST_FILTERS)[number];

export const ORDER_EVENT_SOURCES = ['checkout', 'payment', 'expiration', 'admin'] as const;
export type OrderEventSource = (typeof ORDER_EVENT_SOURCES)[number];

/** One row of order_events: every transition is recorded. */
export interface OrderEvent {
  readonly status: OrderStatus;
  readonly at: string;
  readonly source: OrderEventSource;
}

export const REFUND_STATUSES = ['none', 'pending', 'done'] as const;
export type RefundStatus = (typeof REFUND_STATUSES)[number];

export const ORDER_REQUEST_KINDS = ['cancel', 'return'] as const;
export type OrderRequestKind = (typeof ORDER_REQUEST_KINDS)[number];

export const ORDER_REQUEST_STATUSES = ['requested', 'approved', 'rejected'] as const;
export type OrderRequestStatus = (typeof ORDER_REQUEST_STATUSES)[number];

/** A cancellation or return asked for by the customer; nothing changes until the studio decides. */
export interface OrderRequest {
  readonly id: string;
  readonly kind: OrderRequestKind;
  readonly reason: string;
  readonly status: OrderRequestStatus;
  /** Returns only: the piece goes back to stock. */
  readonly shouldRestock: boolean;
  /** Sent to the customer with the decision. */
  readonly ownerNote: string;
  readonly createdAt: string;
  readonly decidedAt: string | null;
}

export interface OrderItem {
  readonly productId: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceCents: Cents;
  readonly note: string;
}

export interface Order {
  readonly id: string;
  /** UUID used by the backend API; undefined in offline prototype data. */
  readonly publicId?: string;
  readonly customerName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly city: string;
  readonly postalCode: string;
  /** ISO date-time of creation; named `date` so lists can share the "most recent first" sort. */
  readonly date: string;
  readonly status: OrderStatus;
  readonly paymentMethod: string;
  readonly shippingMethod: string;
  readonly shippingCents: Cents;
  /** Expected ship date (ship_by): payment plus the longest production time, in business days. */
  readonly shipBy: string | null;
  readonly shipmentId: string | null;
  readonly trackingCode: string | null;
  readonly refundStatus: RefundStatus;
  readonly customerNote: string;
  readonly items: readonly OrderItem[];
  readonly history: readonly OrderEvent[];
  readonly requests: readonly OrderRequest[];
}

const OPEN_STATUSES: readonly OrderStatus[] = ['pendingPayment', 'paid', 'inProduction'];
const SALE_STATUSES: readonly OrderStatus[] = ['paid', 'inProduction', 'shipped', 'delivered'];

export function itemTotal(item: OrderItem): Cents {
  return multiplyCents(item.unitPriceCents, item.quantity);
}

export function orderSubtotal(order: Order): Cents {
  return sumCents(order.items.map(itemTotal));
}

export function orderTotal(order: Order): Cents {
  return addCents(orderSubtotal(order), order.shippingCents);
}

export function orderPieceCount(order: Order): number {
  return order.items.reduce((count, item) => count + item.quantity, 0);
}

export function hasTracking(status: OrderStatus): boolean {
  return status === 'shipped' || status === 'delivered';
}

/** Takes a place in the production queue limit (RF-60). */
export function isOpenOrder(order: Order): boolean {
  return OPEN_STATUSES.includes(order.status);
}

export function isOpenForProduction(order: Order): boolean {
  return order.status === 'paid' || order.status === 'inProduction';
}

function isSale(order: Order): boolean {
  return SALE_STATUSES.includes(order.status);
}

export function openRequest(order: Order): OrderRequest | null {
  return order.requests.find((request) => request.status === 'requested') ?? null;
}

export function countOpenRequests(orders: readonly Order[]): number {
  return orders.filter((order) => openRequest(order) !== null).length;
}

export function sortMostRecentFirst(orders: readonly Order[]): readonly Order[] {
  return orders.toSorted(compareMostRecentFirst);
}

export function countByStatus(orders: readonly Order[], filter: OrderStatusFilter): number {
  if (filter === 'all') return orders.length;
  return orders.filter((order) => order.status === filter).length;
}

export function filterOrders(
  orders: readonly Order[],
  filter: OrderStatusFilter,
  query: string,
): readonly Order[] {
  const normalizedQuery = normalizeForSearch(query.trim());
  return sortMostRecentFirst(
    orders
      .filter((order) => filter === 'all' || order.status === filter)
      .filter((order) =>
        normalizeForSearch(`${order.id} ${order.customerName} ${order.city}`).includes(normalizedQuery),
      ),
  );
}

export interface QueuedPiece {
  readonly order: Order;
  readonly item: OrderItem;
}

/** Pieces still to be made, oldest order first. */
export function productionQueue(orders: readonly Order[]): readonly QueuedPiece[] {
  return orders
    .filter(isOpenForProduction)
    .toSorted((first, second) => compareMostRecentFirst(second, first))
    .flatMap((order) => order.items.map((item) => ({ order, item })));
}

/** "Peças na mesa": the pieces of the orders already in production. */
export function piecesInProduction(orders: readonly Order[]): number {
  return orders
    .filter((order) => order.status === 'inProduction')
    .reduce((count, order) => count + orderPieceCount(order), 0);
}

export interface MonthlySales {
  /** The month of the most recent sale, so the demo data always shows a full month. */
  readonly referenceDate: Date;
  readonly orderCount: number;
  /** Without shipping (RF-37). */
  readonly subtotalCents: Cents;
}

export function monthlySales(orders: readonly Order[], fallbackDate: Date): MonthlySales {
  const sales = orders.filter(isSale);
  const mostRecent = sortMostRecentFirst(sales)[0];
  const referenceDate = mostRecent === undefined ? fallbackDate : new Date(mostRecent.date);
  const salesInMonth = sales.filter((order) => isSameMonth(new Date(order.date), referenceDate));
  return {
    referenceDate,
    orderCount: salesInMonth.length,
    subtotalCents: sumCents(salesInMonth.map(orderSubtotal)),
  };
}

export function firstName(fullName: string): string {
  return fullName.trim().split(' ')[0] ?? fullName;
}
