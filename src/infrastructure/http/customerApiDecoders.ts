import { BRAZILIAN_UFS } from '../../domain/brazilianUf';
import {
  toOrderPublicId,
  type CustomerOrder,
  type CustomerOrderItem,
  type CustomerOrderRequest,
  type CustomerShippingAddress,
  type CustomizationEntry,
} from '../../domain/customerOrders';
import { toCents } from '../../domain/money';
import { ORDER_REQUEST_KINDS, ORDER_REQUEST_STATUSES } from '../../domain/orders';
import {
  anyText,
  convertedWith,
  integerBetween,
  listOf,
  nonEmptyText,
  nullable,
  objectOf,
  oneOf,
  type Decoder,
} from '../storage/decoders';
import { orderStatusDecoder } from './orderStatusDecoder';

// The backend's public order DTO (GET /orders/{publicId}, GET /customer/orders). Only the fields
// the customer pages show are read; the rest (e-mail, phone, events, internal ids) is dropped here.

const MAX_CENTS = 100_000_000;
const MAX_ORDER_NUMBER = 10_000_000;
const MAX_QUANTITY = 10_000;

const centsDecoder = convertedWith(integerBetween(0, MAX_CENTS), toCents);

const customizationDecoder: Decoder<CustomizationEntry> = objectOf((field) => ({
  label: field('label', nonEmptyText),
  value: field('value', anyText),
}));

const itemDecoder: Decoder<CustomerOrderItem> = objectOf((field) => ({
  name: field('productName', nonEmptyText),
  quantity: field('quantity', integerBetween(1, MAX_QUANTITY)),
  unitPriceCents: field('unitPriceCents', centsDecoder),
  customization: field('customization', listOf(customizationDecoder)),
}));

const addressDecoder: Decoder<CustomerShippingAddress> = objectOf((field) => ({
  cep: field('cep', nonEmptyText),
  street: field('street', anyText),
  number: field('number', anyText),
  complement: field('complement', nullable(anyText)),
  district: field('district', anyText),
  city: field('city', nonEmptyText),
  uf: field('uf', oneOf(BRAZILIAN_UFS)),
}));

const requestDecoder: Decoder<CustomerOrderRequest> = objectOf((field) => ({
  kind: field('kind', oneOf(ORDER_REQUEST_KINDS)),
  status: field('status', oneOf(ORDER_REQUEST_STATUSES)),
  ownerNote: field('ownerNote', nullable(anyText)),
  createdAt: field('createdAt', nonEmptyText),
}));

export const customerOrderDecoder: Decoder<CustomerOrder> = objectOf((field) => ({
  publicId: field('publicId', convertedWith(nonEmptyText, toOrderPublicId)),
  number: field('number', integerBetween(1, MAX_ORDER_NUMBER)),
  status: field('status', orderStatusDecoder),
  createdAt: field('createdAt', nonEmptyText),
  subtotalCents: field('subtotalCents', centsDecoder),
  shippingCents: field('shippingCents', centsDecoder),
  totalCents: field('totalCents', centsDecoder),
  shipBy: field('shipBy', nullable(nonEmptyText)),
  trackingCode: field('trackingCode', nullable(nonEmptyText)),
  shippingServiceName: field('shippingServiceName', nonEmptyText),
  shippingAddress: field('shippingAddress', addressDecoder),
  items: field('items', listOf(itemDecoder)),
  requests: field('requests', listOf(requestDecoder)),
}));

export const customerOrderListDecoder: Decoder<readonly CustomerOrder[]> = objectOf((field) =>
  field('orders', listOf(customerOrderDecoder)),
);
