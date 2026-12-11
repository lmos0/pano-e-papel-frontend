import { normalizeForSearch } from '../shared/text';
import { compareMostRecentFirst, isSameMonth } from './dates';
import { addCents, multiplyCents, sumCents, type Cents } from './money';

export const ORDER_STATUSES = ['new', 'inProduction', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** The happy path an order walks through; cancelled orders leave it. */
export const ORDER_PROGRESS: readonly OrderStatus[] = ['new', 'inProduction', 'shipped', 'delivered'];

export interface OrderItem {
  readonly productId: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceCents: Cents;
  readonly note: string;
}

export interface Order {
  readonly id: string;
  readonly customerName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly city: string;
  readonly postalCode: string;
  /** ISO date-time; named `date` so lists can share the "most recent first" sort. */
  readonly date: string;
  readonly status: OrderStatus;
  readonly paymentMethod: string;
  readonly shippingMethod: string;
  readonly shippingCents: Cents;
  readonly trackingCode: string | null;
  readonly customerNote: string;
  readonly items: readonly OrderItem[];
}

export type OrderStatusFilter = OrderStatus | 'all';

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

export function isOpenForProduction(order: Order): boolean {
  return order.status === 'new' || order.status === 'inProduction';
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

export function updateOrderStatus(order: Order, status: OrderStatus, trackingCode: string | null): Order {
  if (!hasTracking(status)) return { ...order, status };
  return { ...order, status, trackingCode };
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

export interface MonthlySales {
  /** The month of the most recent order, so the demo data always shows a full month. */
  readonly referenceDate: Date;
  readonly orderCount: number;
  readonly totalCents: Cents;
}

export function monthlySales(orders: readonly Order[], fallbackDate: Date): MonthlySales {
  const mostRecent = sortMostRecentFirst(orders)[0];
  const referenceDate = mostRecent === undefined ? fallbackDate : new Date(mostRecent.date);
  const ordersInMonth = orders.filter(
    (order) => order.status !== 'cancelled' && isSameMonth(new Date(order.date), referenceDate),
  );
  return {
    referenceDate,
    orderCount: ordersInMonth.length,
    totalCents: sumCents(ordersInMonth.map(orderTotal)),
  };
}

export function firstName(fullName: string): string {
  return fullName.trim().split(' ')[0] ?? fullName;
}
