import {
  MAX_HIGHLIGHTS,
  MAX_PACKAGE_SIDE_CM,
  MAX_PACKAGE_WEIGHT_GRAMS,
  MAX_PHOTOS_PER_PRODUCT,
  MAX_PRODUCTION_DAYS,
  MAX_STOCK_UNITS,
  MIN_PRODUCTION_DAYS,
  type AdminProduct,
  type PackageSize,
} from '../../domain/adminProduct';
import { BRAZILIAN_UFS } from '../../domain/brazilianUf';
import { MAX_LINE_QUANTITY, MIN_LINE_QUANTITY, type Cart, type CartLine } from '../../domain/cart';
import { PRODUCT_BADGES, SLUG_PATTERN, toCategoryId, toProductId, type Category } from '../../domain/catalog';
import { MAX_CATEGORY_NAME_LENGTH } from '../../domain/categories';
import {
  CUSTOM_FIELD_TYPES,
  MAX_CUSTOM_FIELD_LENGTH,
  MAX_CUSTOM_FIELDS_PER_PRODUCT,
  type CustomField,
} from '../../domain/customFields';
import { HEX_COLOR_PATTERN, ILLUSTRATION_NAMES } from '../../domain/illustration';
import { MAX_STORED_INSTAGRAM_CAPTION_LENGTH, type InstagramPost } from '../../domain/instagram';
import { MESSAGE_STATUSES, type InquiryMessage } from '../../domain/messages';
import { toCents } from '../../domain/money';
import {
  ORDER_EVENT_SOURCES,
  ORDER_REQUEST_KINDS,
  ORDER_REQUEST_STATUSES,
  ORDER_STATUSES,
  REFUND_STATUSES,
  type Order,
  type OrderEvent,
  type OrderItem,
  type OrderRequest,
} from '../../domain/orders';
import {
  MAX_ADJUSTMENT_PERCENT,
  type PriceAdjustmentRecord,
  type PriceChange,
} from '../../domain/priceAdjustment';
import {
  FALLBACK_REGION_KEYS,
  MAX_CARRIER_DAYS,
  MAX_CEP_RANGES_PER_METHOD,
  MAX_CUSTOM_SHIPPING_METHODS,
  MAX_FALLBACK_WEIGHT_STEP_GRAMS,
  MAX_SHIPPING_DESCRIPTION_LENGTH,
  MAX_SHIPPING_METHOD_NAME_LENGTH,
  MIN_FALLBACK_CARRIER_DAYS,
  MIN_FALLBACK_WEIGHT_STEP_GRAMS,
  type AdminShippingConfig,
  type CepRange,
  type CustomShippingMethod,
  type FallbackRegionRule,
  type FallbackTableConfig,
  type PickupAddress,
  type PickupConfig,
} from '../../domain/shippingConfig';
import {
  MAX_OPEN_ORDERS_LIMIT,
  MAX_PAUSED_MESSAGE_LENGTH,
  MIN_OPEN_ORDERS_LIMIT,
  type StoreSettings,
} from '../../domain/storeSettings';
import type { AdminData } from '../../features/admin/adminData';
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
  textMatching,
  textUpTo,
  trueOrFalse,
  type Decoder,
} from './decoders';

// Browser storage is untrusted: anything read back is decoded into domain types here.

const MAX_NOTE_LENGTH = 500;
const IMAGE_DATA_URL_PATTERN = /^data:image\/(jpeg|png|webp);base64,/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;
const INSTAGRAM_POST_URL_PATTERN = /^https:\/\/www\.instagram\.com\/p\/[A-Za-z0-9_-]+\/$/;

const cents = convertedWith(integerBetween(0, Number.MAX_SAFE_INTEGER), toCents);
const productId = convertedWith(textMatching(SLUG_PATTERN), toProductId);
const categoryId = convertedWith(textMatching(SLUG_PATTERN), toCategoryId);
const isoDate = textMatching(ISO_DATE_PATTERN);
const tone = textMatching(HEX_COLOR_PATTERN);
const positiveInteger = integerBetween(1, Number.MAX_SAFE_INTEGER);
const packageSide = integerBetween(1, MAX_PACKAGE_SIDE_CM);

const cartLine = objectOf<CartLine>((field) => ({
  key: field('key', anyText),
  productId: field('productId', productId),
  quantity: field('quantity', integerBetween(MIN_LINE_QUANTITY, MAX_LINE_QUANTITY)),
  note: field('note', textUpTo(MAX_NOTE_LENGTH)),
}));

export const cartDecoder: Decoder<Cart> = listOf(cartLine);

const category = objectOf<Category>((field) => ({
  id: field('id', categoryId),
  name: field('name', textUpTo(MAX_CATEGORY_NAME_LENGTH)),
}));

const packageSize = objectOf<PackageSize>((field) => ({
  weightGrams: field('weightGrams', integerBetween(1, MAX_PACKAGE_WEIGHT_GRAMS)),
  heightCm: field('heightCm', packageSide),
  widthCm: field('widthCm', packageSide),
  lengthCm: field('lengthCm', packageSide),
}));

const customField = objectOf<CustomField>((field) => ({
  id: field('id', nonEmptyText),
  label: field('label', nonEmptyText),
  type: field('type', oneOf(CUSTOM_FIELD_TYPES)),
  isRequired: field('isRequired', trueOrFalse),
  maxLength: field('maxLength', nullable(integerBetween(1, MAX_CUSTOM_FIELD_LENGTH))),
  options: field('options', listOf(nonEmptyText)),
  placeholder: field('placeholder', anyText),
}));

const adminProduct = objectOf<AdminProduct>((field) => ({
  id: field('id', productId),
  name: field('name', nonEmptyText),
  categoryId: field('categoryId', categoryId),
  priceCents: field('priceCents', cents),
  promoPriceCents: field('promoPriceCents', nullable(cents)),
  illustration: field('illustration', nullable(oneOf(ILLUSTRATION_NAMES))),
  tone: field('tone', tone),
  description: field('description', anyText),
  highlights: field('highlights', listOf(nonEmptyText, MAX_HIGHLIGHTS)),
  stockUnits: field('stockUnits', integerBetween(0, MAX_STOCK_UNITS)),
  productionDays: field('productionDays', integerBetween(MIN_PRODUCTION_DAYS, MAX_PRODUCTION_DAYS)),
  packageSize: field('packageSize', packageSize),
  customFields: field('customFields', listOf(customField, MAX_CUSTOM_FIELDS_PER_PRODUCT)),
  badge: field('badge', nullable(oneOf(PRODUCT_BADGES))),
  isActive: field('isActive', trueOrFalse),
  photos: field('photos', listOf(textMatching(IMAGE_DATA_URL_PATTERN), MAX_PHOTOS_PER_PRODUCT)),
}));

const orderItem = objectOf<OrderItem>((field) => ({
  productId: field('productId', anyText),
  name: field('name', anyText),
  quantity: field('quantity', positiveInteger),
  unitPriceCents: field('unitPriceCents', cents),
  note: field('note', anyText),
}));

const orderEvent = objectOf<OrderEvent>((field) => ({
  status: field('status', oneOf(ORDER_STATUSES)),
  at: field('at', isoDate),
  source: field('source', oneOf(ORDER_EVENT_SOURCES)),
}));

const orderRequest = objectOf<OrderRequest>((field) => ({
  id: field('id', nonEmptyText),
  kind: field('kind', oneOf(ORDER_REQUEST_KINDS)),
  reason: field('reason', anyText),
  status: field('status', oneOf(ORDER_REQUEST_STATUSES)),
  shouldRestock: field('shouldRestock', trueOrFalse),
  ownerNote: field('ownerNote', anyText),
  createdAt: field('createdAt', isoDate),
  decidedAt: field('decidedAt', nullable(isoDate)),
}));

const order = objectOf<Order>((field) => ({
  id: field('id', anyText),
  customerName: field('customerName', anyText),
  email: field('email', anyText),
  phone: field('phone', anyText),
  address: field('address', anyText),
  city: field('city', anyText),
  postalCode: field('postalCode', anyText),
  date: field('date', isoDate),
  status: field('status', oneOf(ORDER_STATUSES)),
  paymentMethod: field('paymentMethod', anyText),
  shippingMethod: field('shippingMethod', anyText),
  shippingCents: field('shippingCents', cents),
  shipBy: field('shipBy', nullable(isoDate)),
  shipmentId: field('shipmentId', nullable(anyText)),
  trackingCode: field('trackingCode', nullable(anyText)),
  refundStatus: field('refundStatus', oneOf(REFUND_STATUSES)),
  customerNote: field('customerNote', anyText),
  items: field('items', listOf(orderItem)),
  history: field('history', listOf(orderEvent)),
  requests: field('requests', listOf(orderRequest)),
}));

const message = objectOf<InquiryMessage>((field) => ({
  id: field('id', anyText),
  name: field('name', anyText),
  contact: field('contact', anyText),
  date: field('date', isoDate),
  partyDate: field('partyDate', nullable(isoDate)),
  theme: field('theme', anyText),
  isRead: field('isRead', trueOrFalse),
  status: field('status', oneOf(MESSAGE_STATUSES)),
  internalNotes: field('internalNotes', anyText),
  body: field('body', anyText),
}));

const instagramPost = objectOf<InstagramPost>((field) => ({
  id: field('id', anyText),
  url: field('url', textMatching(INSTAGRAM_POST_URL_PATTERN)),
  photo: field('photo', nullable(textMatching(IMAGE_DATA_URL_PATTERN))),
  illustration: field('illustration', nullable(oneOf(ILLUSTRATION_NAMES))),
  tone: field('tone', tone),
  caption: field('caption', textUpTo(MAX_STORED_INSTAGRAM_CAPTION_LENGTH)),
  createdAt: field('createdAt', isoDate),
  position: field('position', nullable(positiveInteger)),
}));

const priceChange = objectOf<PriceChange>((field) => ({
  productId: field('productId', productId),
  name: field('name', anyText),
  currentCents: field('currentCents', cents),
  newCents: field('newCents', cents),
}));

const priceAdjustmentRecord = objectOf<PriceAdjustmentRecord>((field) => ({
  id: field('id', nonEmptyText),
  appliedAt: field('appliedAt', isoDate),
  scope: field('scope', (input, path) => (input === 'all' ? 'all' : categoryId(input, path))),
  direction: field('direction', oneOf(['increase', 'decrease'])),
  percent: field('percent', numberBetween(0, MAX_ADJUSTMENT_PERCENT)),
  shouldRoundToNinety: field('shouldRoundToNinety', trueOrFalse),
  note: field('note', anyText),
  changes: field('changes', listOf(priceChange)),
}));

const fallbackRegionRule = objectOf<FallbackRegionRule>((field) => ({
  region: field('region', oneOf(FALLBACK_REGION_KEYS)),
  label: field('label', nonEmptyText),
  cepPrefixes: field('cepPrefixes', listOf(nonEmptyText)),
  pacBaseCents: field('pacBaseCents', cents),
  pacDays: field('pacDays', integerBetween(MIN_FALLBACK_CARRIER_DAYS, MAX_CARRIER_DAYS)),
  sedexBaseCents: field('sedexBaseCents', cents),
  sedexDays: field('sedexDays', integerBetween(MIN_FALLBACK_CARRIER_DAYS, MAX_CARRIER_DAYS)),
}));

const fallbackTable = objectOf<FallbackTableConfig>((field) => ({
  weightStepGrams: field(
    'weightStepGrams',
    integerBetween(MIN_FALLBACK_WEIGHT_STEP_GRAMS, MAX_FALLBACK_WEIGHT_STEP_GRAMS),
  ),
  extraWeightStepCents: field('extraWeightStepCents', cents),
  regions: field('regions', listOf(fallbackRegionRule, FALLBACK_REGION_KEYS.length)),
}));

const pickupAddress = objectOf<PickupAddress>((field) => ({
  cep: field('cep', nonEmptyText),
  street: field('street', nonEmptyText),
  number: field('number', nonEmptyText),
  complement: field('complement', nullable(anyText)),
  district: field('district', nonEmptyText),
  city: field('city', nonEmptyText),
  uf: field('uf', oneOf(BRAZILIAN_UFS)),
}));

const pickupConfig = objectOf<PickupConfig>((field) => ({
  enabled: field('enabled', trueOrFalse),
  name: field('name', textUpTo(MAX_SHIPPING_METHOD_NAME_LENGTH)),
  priceCents: field('priceCents', cents),
  carrierDays: field('carrierDays', integerBetween(0, MAX_CARRIER_DAYS)),
  instructions: field('instructions', nullable(textUpTo(MAX_SHIPPING_DESCRIPTION_LENGTH))),
  address: field('address', nullable(pickupAddress)),
}));

const cepRange = objectOf<CepRange>((field) => ({
  start: field('start', nonEmptyText),
  end: field('end', nonEmptyText),
}));

const customShippingMethod = objectOf<CustomShippingMethod>((field) => ({
  id: field('id', nonEmptyText),
  name: field('name', textUpTo(MAX_SHIPPING_METHOD_NAME_LENGTH)),
  description: field('description', nullable(textUpTo(MAX_SHIPPING_DESCRIPTION_LENGTH))),
  priceCents: field('priceCents', cents),
  carrierDays: field('carrierDays', integerBetween(0, MAX_CARRIER_DAYS)),
  cepRanges: field('cepRanges', listOf(cepRange, MAX_CEP_RANGES_PER_METHOD)),
  enabled: field('enabled', trueOrFalse),
  position: field('position', integerBetween(0, Number.MAX_SAFE_INTEGER)),
  createdAt: field('createdAt', isoDate),
  updatedAt: field('updatedAt', isoDate),
}));

const adminShippingConfig = objectOf<AdminShippingConfig>((field) => ({
  melhorEnvioEnabled: field('melhorEnvioEnabled', trueOrFalse),
  melhorEnvioConfigured: field('melhorEnvioConfigured', trueOrFalse),
  fallbackTable: field('fallbackTable', fallbackTable),
  pickup: field('pickup', pickupConfig),
  customMethods: field('customMethods', listOf(customShippingMethod, MAX_CUSTOM_SHIPPING_METHODS)),
  updatedAt: field('updatedAt', isoDate),
}));

const storeSettings = objectOf<StoreSettings>((field) => ({
  openOrdersLimit: field(
    'openOrdersLimit',
    nullable(integerBetween(MIN_OPEN_ORDERS_LIMIT, MAX_OPEN_ORDERS_LIMIT)),
  ),
  isPaused: field('isPaused', trueOrFalse),
  pausedMessage: field('pausedMessage', textUpTo(MAX_PAUSED_MESSAGE_LENGTH)),
}));

export const adminDataDecoder = objectOf<AdminData>((field) => ({
  categories: field('categories', listOf(category)),
  products: field('products', listOf(adminProduct)),
  priceAdjustments: field('priceAdjustments', listOf(priceAdjustmentRecord)),
  orders: field('orders', listOf(order)),
  messages: field('messages', listOf(message)),
  instagramPosts: field('instagramPosts', listOf(instagramPost)),
  shipping: field('shipping', adminShippingConfig),
  settings: field('settings', storeSettings),
}));
