import {
  PRODUCT_BADGES,
  toCategoryId,
  toProductId,
  type Category,
  type Product,
  type ProductBadge,
} from '../../domain/catalog';
import { CUSTOM_FIELD_TYPES, type CustomField } from '../../domain/customFields';
import { toCents } from '../../domain/money';
import type {
  CheckoutResult,
  PublicOrderSummary,
  ShippingOption,
  ShippingQuoteResult,
  StoreCatalogSnapshot,
  StoreInstagramPost,
} from '../../features/store/ports';
import {
  anyText,
  convertedWith,
  integerBetween,
  listOf,
  nonEmptyText,
  nullable,
  objectOf,
  oneOf,
  trueOrFalse,
  type Decoder,
} from '../storage/decoders';
import { visualFallbackForSlug } from './catalogVisuals';

const STORE_AVAILABILITY_VALUES = ['open', 'paused', 'full'] as const;
const SHIPPING_SOURCES = ['melhor_envio', 'fallback_table'] as const;
const MAX_CENTS = 100_000_000;
const MAX_COUNT = 10_000;

const badgeDecoder: Decoder<ProductBadge | null> = (input, path) => {
  if (input === null) return null;
  const text = anyText(input, path);
  return PRODUCT_BADGES.find((badge) => badge === text) ?? null;
};

const categoryDecoder: Decoder<Category> = objectOf((field) => ({
  id: field('id', convertedWith(nonEmptyText, toCategoryId)),
  name: field('name', nonEmptyText),
}));

const imageDecoder = objectOf((field) => ({
  url: field('url', nonEmptyText),
  position: field('position', integerBetween(0, MAX_COUNT)),
}));

const customFieldDecoder: Decoder<CustomField> = objectOf((field) => {
  const key = field('key', nonEmptyText);
  return {
    id: key,
    key,
    label: field('label', nonEmptyText),
    type: field('type', oneOf(CUSTOM_FIELD_TYPES)),
    isRequired: field('required', trueOrFalse),
    maxLength: field('maxLength', nullable(integerBetween(1, MAX_COUNT))),
    options: field('options', listOf(nonEmptyText)),
    placeholder: field('placeholder', anyText),
  };
});

const productDecoder: Decoder<Product> = objectOf((field) => {
  const slug = field('slug', nonEmptyText);
  const visual = visualFallbackForSlug(slug);
  const images = field('images', listOf(imageDecoder));
  const customFields = field('customFields', listOf(customFieldDecoder));
  const coverImage = images.toSorted((first, second) => first.position - second.position)[0];
  const firstCustomField = customFields[0];

  return {
    id: field('id', convertedWith(nonEmptyText, toProductId)),
    categoryId: field('categoryId', convertedWith(nonEmptyText, toCategoryId)),
    name: field('name', nonEmptyText),
    description: field('description', anyText),
    highlights: field('highlights', listOf(nonEmptyText)),
    badge: field('badge', badgeDecoder),
    priceCents: field('priceCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
    stock: field('stock', integerBetween(0, MAX_COUNT)),
    productionDays: field('productionDays', integerBetween(1, 365)),
    illustration: visual.illustration,
    tone: visual.tone,
    photoUrl: coverImage?.url ?? null,
    personalizationPrompt: firstCustomField?.label ?? null,
    customFields,
  };
});

export const publicCatalogDecoder: Decoder<StoreCatalogSnapshot> = objectOf((field) => ({
  store: field(
    'store',
    objectOf((storeField) => ({
      acceptingOrders: storeField('acceptingOrders', trueOrFalse),
      availability: storeField('availability', oneOf(STORE_AVAILABILITY_VALUES)),
      pausedMessage: storeField('pausedMessage', anyText),
    })),
  ),
  catalog: {
    categories: field('categories', listOf(categoryDecoder)),
    products: field('products', listOf(productDecoder)),
  },
}));

const instagramPostDecoder: Decoder<StoreInstagramPost> = objectOf((field) => ({
  id: field('id', nonEmptyText),
  url: field('url', nonEmptyText),
  imageUrl: field('imageUrl', nonEmptyText),
  caption: field('caption', nonEmptyText),
}));

export const publicInstagramDecoder: Decoder<readonly StoreInstagramPost[]> = objectOf((field) =>
  field('posts', listOf(instagramPostDecoder)),
);

const shippingOptionDecoder: Decoder<ShippingOption> = objectOf((field) => ({
  serviceId: field('serviceId', nonEmptyText),
  serviceName: field('serviceName', nonEmptyText),
  companyName: field('companyName', nonEmptyText),
  priceCents: field('priceCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
  carrierDays: field('carrierDays', integerBetween(0, 365)),
  productionDays: field('productionDays', integerBetween(0, 365)),
  totalBusinessDays: field('totalBusinessDays', integerBetween(0, 365)),
  estimatedDeliveryDate: field('estimatedDeliveryDate', nonEmptyText),
  source: field('source', oneOf(SHIPPING_SOURCES)),
}));

export const shippingQuoteDecoder: Decoder<ShippingQuoteResult> = objectOf((field) => ({
  destinationCep: field('destinationCep', nonEmptyText),
  productionDays: field('productionDays', integerBetween(0, 365)),
  options: field('options', listOf(shippingOptionDecoder)),
}));

export const checkoutResultDecoder: Decoder<CheckoutResult> = objectOf((field) => ({
  publicId: field('publicId', nonEmptyText),
  number: field('number', integerBetween(1, 10_000_000)),
  accessKey: field('accessKey', nonEmptyText),
  checkoutUrl: field('checkoutUrl', nonEmptyText),
  expiresAt: field('expiresAt', nonEmptyText),
  subtotalCents: field('subtotalCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
  shippingCents: field('shippingCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
  totalCents: field('totalCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
}));

export const quoteSubmittedDecoder: Decoder<{ readonly accepted: boolean }> = objectOf((field) => ({
  accepted: field('accepted', trueOrFalse),
}));

export const publicOrderSummaryDecoder: Decoder<PublicOrderSummary> = objectOf((field) => ({
  publicId: field('publicId', nonEmptyText),
  number: field('number', integerBetween(1, 10_000_000)),
  status: field('status', nonEmptyText),
  totalCents: field('totalCents', convertedWith(integerBetween(0, MAX_CENTS), toCents)),
  trackingCode: field('trackingCode', nullable(nonEmptyText)),
  shipBy: field('shipBy', nullable(nonEmptyText)),
}));
