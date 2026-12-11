import type { AdminProduct, PackageSize } from '../../domain/adminProduct';
import {
  PRODUCT_BADGES,
  toCategoryId,
  toProductId,
  type Category,
  type ProductBadge,
} from '../../domain/catalog';
import { CUSTOM_FIELD_TYPES, type CustomField } from '../../domain/customFields';
import type { InstagramPost } from '../../domain/instagram';
import type { InquiryMessage, MessageStatus } from '../../domain/messages';
import { toCents } from '../../domain/money';
import {
  ORDER_REQUEST_KINDS,
  ORDER_REQUEST_STATUSES,
  REFUND_STATUSES,
  type Order,
  type OrderEvent,
  type OrderEventSource,
  type OrderItem,
  type OrderRequest,
  type OrderStatus,
} from '../../domain/orders';
import type { PriceAdjustmentRecord, PriceChange } from '../../domain/priceAdjustment';
import type { StoreSettings } from '../../domain/storeSettings';
import {
  anyText,
  convertedWith,
  integerBetween,
  listOf,
  nonEmptyText,
  nullable,
  numberBetween,
  objectOf,
  oneOf,
  trueOrFalse,
  type Decoder,
} from '../storage/decoders';
import { visualFallbackForSlug } from './catalogVisuals';

const MAX_CENTS = 100_000_000;
const MAX_COUNT = 10_000;
const MAX_WEIGHT = 30_000;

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

const BACKEND_EVENT_SOURCES = ['checkout', 'webhook', 'reconciliation', 'expiration', 'admin'] as const;
type BackendEventSource = (typeof BACKEND_EVENT_SOURCES)[number];

const EVENT_SOURCE_MAP = {
  checkout: 'checkout',
  webhook: 'payment',
  reconciliation: 'payment',
  expiration: 'expiration',
  admin: 'admin',
} as const satisfies Record<BackendEventSource, OrderEventSource>;

const BACKEND_QUOTE_STATUSES = ['new', 'read', 'answered', 'archived'] as const;
type BackendQuoteStatus = (typeof BACKEND_QUOTE_STATUSES)[number];

const BACKEND_ROUNDING_MODES = ['none', 'round_90', 'round_integer'] as const;

export interface DecodedAdminProduct {
  readonly product: AdminProduct;
  readonly r2KeysByUrl: Readonly<Record<string, string>>;
}

export interface DecodedInstagramPost {
  readonly post: InstagramPost;
  readonly r2Key: string;
}

export interface PresignedUploadDto {
  readonly uploadUrl: string;
  readonly r2Key: string;
  readonly publicUrl: string;
  readonly requiredHeaders: Readonly<Record<string, string>>;
}

const badgeDecoder: Decoder<ProductBadge | null> = (input, path) => {
  if (input === null) return null;
  const text = anyText(input, path);
  return PRODUCT_BADGES.find((badge) => badge === text) ?? null;
};

export const adminMeDecoder: Decoder<string> = objectOf((field) => field('email', nonEmptyText));

export const adminCategoryDecoder: Decoder<Category> = objectOf((field) => ({
  id: field('id', convertedWith(nonEmptyText, toCategoryId)),
  name: field('name', nonEmptyText),
}));

export const adminCategoriesListDecoder: Decoder<readonly Category[]> = objectOf((field) =>
  field('categories', listOf(adminCategoryDecoder)),
);

const packageSizeDecoder: Decoder<PackageSize> = objectOf((field) => ({
  weightGrams: field('weightGrams', integerBetween(1, MAX_WEIGHT)),
  heightCm: field('heightCm', integerBetween(1, 500)),
  widthCm: field('widthCm', integerBetween(1, 500)),
  lengthCm: field('lengthCm', integerBetween(1, 500)),
}));

const productImageDecoder = objectOf((field) => ({
  r2Key: field('r2Key', nonEmptyText),
  url: field('url', nonEmptyText),
  position: field('position', integerBetween(0, MAX_COUNT)),
}));

const productCustomFieldDecoder: Decoder<CustomField> = objectOf((field) => ({
  id: field('id', nonEmptyText),
  key: field('key', nonEmptyText),
  label: field('label', nonEmptyText),
  type: field('type', oneOf(CUSTOM_FIELD_TYPES)),
  isRequired: field('required', trueOrFalse),
  maxLength: field('maxLength', nullable(integerBetween(1, MAX_COUNT))),
  options: field('options', listOf(nonEmptyText)),
  placeholder: field('placeholder', anyText),
}));

export const adminProductDecoder: Decoder<DecodedAdminProduct> = objectOf((field) => {
  const slug = field('slug', nonEmptyText);
  const visual = visualFallbackForSlug(slug);
  const images = field('images', listOf(productImageDecoder)).toSorted(
    (first, second) => first.position - second.position,
  );
  const r2KeysByUrl: Record<string, string> = {};
  for (const image of images) {
    r2KeysByUrl[image.url] = image.r2Key;
  }

  return {
    product: {
      id: field('id', convertedWith(nonEmptyText, toProductId)),
      categoryId: field('categoryId', convertedWith(nonEmptyText, toCategoryId)),
      name: field('name', nonEmptyText),
      description: field('description', anyText),
      highlights: field('highlights', listOf(nonEmptyText)),
      badge: field('badge', badgeDecoder),
      priceCents: field('priceCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
      promoPriceCents: null,
      stockUnits: field('stock', integerBetween(0, MAX_COUNT)),
      productionDays: field('productionDays', integerBetween(1, 365)),
      packageSize: field('packageSize', packageSizeDecoder),
      isActive: field('visible', trueOrFalse),
      illustration: images.length > 0 ? null : visual.illustration,
      tone: visual.tone,
      photos: images.map((image) => image.url),
      customFields: field('customFields', listOf(productCustomFieldDecoder)),
    },
    r2KeysByUrl,
  };
});

export const adminProductsListDecoder: Decoder<readonly DecodedAdminProduct[]> = objectOf((field) =>
  field('products', listOf(adminProductDecoder)),
);

const priceChangeDecoder: Decoder<PriceChange> = objectOf((field) => ({
  productId: field('productId', convertedWith(nonEmptyText, toProductId)),
  name: field('productName', nonEmptyText),
  currentCents: field('oldPriceCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
  newCents: field('newPriceCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
}));

export const adminPriceAdjustmentDecoder: Decoder<PriceAdjustmentRecord> = objectOf((field) => {
  const signed = field('percent', numberBetween(-90, 90));
  const categoryId = field('categoryId', nullable(convertedWith(nonEmptyText, toCategoryId)));
  const rounding = field('rounding', oneOf(BACKEND_ROUNDING_MODES));
  return {
    id: field('id', nonEmptyText),
    scope: categoryId ?? 'all',
    direction: signed < 0 ? 'decrease' : 'increase',
    percent: Math.abs(signed),
    shouldRoundToNinety: rounding === 'round_90',
    appliedAt: field('appliedAt', nonEmptyText),
    note: field('note', nullable(anyText)) ?? '',
    changes: field('items', listOf(priceChangeDecoder)),
  };
});

export const adminPriceAdjustmentsListDecoder: Decoder<readonly PriceAdjustmentRecord[]> = objectOf((field) =>
  field('adjustments', listOf(adminPriceAdjustmentDecoder)),
);

const customizationEntryDecoder = objectOf((field) => ({
  label: field('label', nonEmptyText),
  value: field('value', anyText),
}));

const orderItemDecoder: Decoder<OrderItem> = objectOf((field) => {
  const entries = field('customization', listOf(customizationEntryDecoder));
  const note = entries.map((entry) => `${entry.label}: ${entry.value}`).join(' · ');
  return {
    productId: field('productId', nonEmptyText),
    name: field('productName', nonEmptyText),
    unitPriceCents: field('unitPriceCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
    quantity: field('quantity', integerBetween(1, MAX_COUNT)),
    note,
  };
});

const orderEventDecoder: Decoder<OrderEvent> = objectOf((field) => ({
  status: ORDER_STATUS_MAP[field('toStatus', oneOf(BACKEND_ORDER_STATUSES))],
  at: field('createdAt', nonEmptyText),
  source: EVENT_SOURCE_MAP[field('source', oneOf(BACKEND_EVENT_SOURCES))],
}));

const orderRequestDecoder: Decoder<OrderRequest> = objectOf((field) => ({
  id: field('id', nonEmptyText),
  kind: field('kind', oneOf(ORDER_REQUEST_KINDS)),
  reason: field('reason', anyText),
  status: field('status', oneOf(ORDER_REQUEST_STATUSES)),
  shouldRestock: field('restock', trueOrFalse),
  ownerNote: field('ownerNote', nullable(anyText)) ?? '',
  createdAt: field('createdAt', nonEmptyText),
  decidedAt: field('decidedAt', nullable(nonEmptyText)),
}));

const shippingAddressDecoder = objectOf((field) => ({
  cep: field('cep', anyText),
  street: field('street', anyText),
  number: field('number', anyText),
  complement: field('complement', nullable(anyText)),
  district: field('district', anyText),
  city: field('city', anyText),
  uf: field('uf', anyText),
}));

function formatShippingAddress(address: {
  readonly street: string;
  readonly number: string;
  readonly complement: string | null;
  readonly district: string;
}): string {
  const main = `${address.street}, ${address.number}`;
  const withComplement =
    address.complement !== null && address.complement.trim() !== ''
      ? `${main} (${address.complement.trim()})`
      : main;
  return address.district !== '' ? `${withComplement} · ${address.district}` : withComplement;
}

export const adminOrderDecoder: Decoder<Order> = objectOf((field) => {
  const number = field('number', integerBetween(1, 10_000_000));
  const address = field('shippingAddress', shippingAddressDecoder);
  return {
    id: `#${number}`,
    publicId: field('publicId', nonEmptyText),
    customerName: field('customerName', nonEmptyText),
    email: field('customerEmail', nonEmptyText),
    phone: field('customerPhone', nullable(anyText)) ?? '',
    address: formatShippingAddress(address),
    city: `${address.city} / ${address.uf}`,
    postalCode: address.cep,
    date: field('createdAt', nonEmptyText),
    status: ORDER_STATUS_MAP[field('status', oneOf(BACKEND_ORDER_STATUSES))],
    paymentMethod: 'AbacatePay',
    shippingMethod: field('shippingServiceName', nonEmptyText),
    shippingCents: field('shippingCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
    shipBy: field('shipBy', nullable(nonEmptyText)),
    shipmentId: field('melhorEnvioShipmentId', nullable(nonEmptyText)),
    trackingCode: field('trackingCode', nullable(nonEmptyText)),
    refundStatus: field('refundStatus', oneOf(REFUND_STATUSES)),
    customerNote: '',
    items: field('items', listOf(orderItemDecoder)),
    history: field('events', listOf(orderEventDecoder)),
    requests: field('requests', listOf(orderRequestDecoder)),
  };
});

export const adminOrdersListDecoder: Decoder<readonly Order[]> = objectOf((field) =>
  field('orders', listOf(adminOrderDecoder)),
);

function mapQuoteStatus(status: BackendQuoteStatus): MessageStatus {
  return status === 'read' ? 'new' : status;
}

export const adminQuoteRequestDecoder: Decoder<InquiryMessage> = objectOf((field) => {
  const rawStatus = field('status', oneOf(BACKEND_QUOTE_STATUSES));
  const readAt = field('readAt', nullable(nonEmptyText));
  return {
    id: field('id', nonEmptyText),
    name: field('name', nonEmptyText),
    contact: field('contact', nonEmptyText),
    date: field('createdAt', nonEmptyText),
    partyDate: field('partyDate', nullable(nonEmptyText)),
    theme: field('theme', nullable(anyText)) ?? '',
    isRead: rawStatus !== 'new' || readAt !== null,
    status: mapQuoteStatus(rawStatus),
    internalNotes: field('ownerNotes', nullable(anyText)) ?? '',
    body: field('details', anyText),
  };
});

export const adminQuoteRequestsListDecoder: Decoder<readonly InquiryMessage[]> = objectOf((field) =>
  field('quoteRequests', listOf(adminQuoteRequestDecoder)),
);

export const adminInstagramPostDecoder: Decoder<DecodedInstagramPost> = objectOf((field) => {
  const isVisible = field('visible', trueOrFalse);
  const rawPosition = field('position', integerBetween(0, MAX_COUNT));
  const r2Key = field('r2Key', nonEmptyText);
  return {
    post: {
      id: field('id', nonEmptyText),
      url: field('url', nonEmptyText),
      photo: field('imageUrl', nonEmptyText),
      illustration: null,
      tone: '#F1ECE3',
      caption: field('caption', nonEmptyText),
      createdAt: field('createdAt', nonEmptyText),
      position: isVisible ? Math.max(1, rawPosition) : null,
    },
    r2Key,
  };
});

export const adminInstagramPostsListDecoder: Decoder<readonly DecodedInstagramPost[]> = objectOf((field) =>
  field('posts', listOf(adminInstagramPostDecoder)),
);

export const adminSettingsDecoder: Decoder<StoreSettings> = objectOf((field) => ({
  openOrdersLimit: field('openOrdersLimit', nullable(integerBetween(1, 500))),
  isPaused: field('ordersPaused', trueOrFalse),
  pausedMessage: field('pausedMessage', anyText),
}));

const stringRecordDecoder: Decoder<Readonly<Record<string, string>>> = (input, path) => {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error(`Invalid headers at ${path}.`);
  }
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    if (typeof value === 'string') result[key] = value;
  }
  return result;
};

export const presignedUploadDecoder: Decoder<PresignedUploadDto> = objectOf((field) => ({
  uploadUrl: field('uploadUrl', nonEmptyText),
  r2Key: field('r2Key', nonEmptyText),
  publicUrl: field('publicUrl', nonEmptyText),
  requiredHeaders: field('requiredHeaders', stringRecordDecoder),
}));
