import type { Brand } from '../shared/brand';
import { ValidationError } from '../shared/errors';
import type { BrazilianUf } from './brazilianUf';
import type { Cents } from './money';
import { ORDER_PROGRESS, type OrderRequestKind, type OrderRequestStatus, type OrderStatus } from './orders';

// The order as the customer sees it: what the public order page and "meus pedidos" show.

/** The order's public UUID: the only id the customer ever handles (never the internal one). */
export type OrderPublicId = Brand<string, 'OrderPublicId'>;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isOrderPublicId(raw: string): raw is OrderPublicId {
  return UUID_PATTERN.test(raw);
}

export function toOrderPublicId(raw: string): OrderPublicId {
  if (!isOrderPublicId(raw)) throw new ValidationError('Invalid order public id.');
  return raw;
}

export const REQUEST_REASON_MIN_LENGTH = 5;
export const REQUEST_REASON_MAX_LENGTH = 1_000;

export interface CustomizationEntry {
  readonly label: string;
  readonly value: string;
}

export interface CustomerOrderItem {
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceCents: Cents;
  readonly customization: readonly CustomizationEntry[];
}

export interface CustomerShippingAddress {
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement: string | null;
  readonly district: string;
  readonly city: string;
  readonly uf: BrazilianUf;
}

export interface CustomerOrderRequest {
  readonly kind: OrderRequestKind;
  readonly status: OrderRequestStatus;
  /** The studio's answer, once decided. */
  readonly ownerNote: string | null;
  readonly createdAt: string;
}

export interface CustomerOrder {
  readonly publicId: OrderPublicId;
  readonly number: number;
  readonly status: OrderStatus;
  readonly createdAt: string;
  readonly subtotalCents: Cents;
  readonly shippingCents: Cents;
  readonly totalCents: Cents;
  /** Expected ship date; null until the order is paid. */
  readonly shipBy: string | null;
  readonly trackingCode: string | null;
  /** The shipping service chosen at checkout, such as "PAC" or "SEDEX". */
  readonly shippingServiceName: string;
  readonly shippingAddress: CustomerShippingAddress;
  readonly items: readonly CustomerOrderItem[];
  readonly requests: readonly CustomerOrderRequest[];
}

/** Where the order stands on paid → in production → shipped → delivered, or null when it left that path. */
export function progressStepIndex(status: OrderStatus): number | null {
  const stepIndex = ORDER_PROGRESS.indexOf(status);
  return stepIndex === -1 ? null : stepIndex;
}

/** The ship date only matters while the piece is still in the studio. */
export function isAwaitingShipment(status: OrderStatus): boolean {
  return status === 'paid' || status === 'inProduction';
}

/** The most recent request, which is the one the customer needs to hear about. */
export function latestRequest(order: CustomerOrder): CustomerOrderRequest | null {
  const sorted = order.requests.toSorted((first, second) => second.createdAt.localeCompare(first.createdAt));
  return sorted[0] ?? null;
}

const REQUESTABLE_KIND_BY_STATUS: Partial<Record<OrderStatus, OrderRequestKind>> = {
  // Cancelling is only possible before production starts (RF-26); returning, after delivery (RF-27).
  paid: 'cancel',
  delivered: 'return',
};

/** What the customer may ask for now, or null. Only one request can be open at a time (RF-29). */
export function requestableKind(order: CustomerOrder): OrderRequestKind | null {
  const hasOpenRequest = order.requests.some((request) => request.status === 'requested');
  if (hasOpenRequest) return null;
  return REQUESTABLE_KIND_BY_STATUS[order.status] ?? null;
}

export type RequestReasonError = 'too_short' | 'too_long';

export function validateRequestReason(reason: string): RequestReasonError | null {
  const length = reason.trim().length;
  if (length < REQUEST_REASON_MIN_LENGTH) return 'too_short';
  if (length > REQUEST_REASON_MAX_LENGTH) return 'too_long';
  return null;
}
