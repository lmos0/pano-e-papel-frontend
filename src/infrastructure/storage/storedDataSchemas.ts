import { z } from 'zod';
import { MAX_LINE_QUANTITY, MIN_LINE_QUANTITY } from '../../domain/cart';
import { CATEGORY_IDS, PRODUCT_BADGES, PRODUCT_ID_PATTERN, toProductId } from '../../domain/catalog';
import { MAX_PHOTOS_PER_PRODUCT, MAX_PRODUCTION_DAYS, MIN_PRODUCTION_DAYS } from '../../domain/adminProduct';
import { HEX_COLOR_PATTERN, ILLUSTRATION_NAMES } from '../../domain/illustration';
import { MESSAGE_STATUSES } from '../../domain/messages';
import { toCents } from '../../domain/money';
import { ORDER_STATUSES } from '../../domain/orders';

// Browser storage is untrusted: anything read back is parsed into domain types here.

const MAX_NOTE_LENGTH = 500;
const IMAGE_DATA_URL_PATTERN = /^data:image\/(jpeg|png|webp);base64,/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;

const centsSchema = z.number().int().nonnegative().transform(toCents);
const productIdSchema = z.string().regex(PRODUCT_ID_PATTERN).transform(toProductId);
const isoDateSchema = z.string().regex(ISO_DATE_PATTERN);
const toneSchema = z.string().regex(HEX_COLOR_PATTERN);

export const cartSchema = z.array(
  z.object({
    key: z.string(),
    productId: productIdSchema,
    quantity: z.number().int().min(MIN_LINE_QUANTITY).max(MAX_LINE_QUANTITY),
    note: z.string().max(MAX_NOTE_LENGTH),
  }),
);

const adminProductSchema = z.object({
  id: productIdSchema,
  name: z.string().min(1),
  categoryId: z.enum(CATEGORY_IDS),
  priceCents: centsSchema,
  promoPriceCents: centsSchema.nullable(),
  illustration: z.enum(ILLUSTRATION_NAMES).nullable(),
  tone: toneSchema,
  description: z.string(),
  productionDays: z.number().int().min(MIN_PRODUCTION_DAYS).max(MAX_PRODUCTION_DAYS),
  personalizationPrompt: z.string().nullable(),
  badge: z.enum(PRODUCT_BADGES).nullable(),
  isActive: z.boolean(),
  photos: z.array(z.string().regex(IMAGE_DATA_URL_PATTERN)).max(MAX_PHOTOS_PER_PRODUCT),
});

const orderSchema = z.object({
  id: z.string(),
  customerName: z.string(),
  email: z.string(),
  phone: z.string(),
  address: z.string(),
  city: z.string(),
  postalCode: z.string(),
  date: isoDateSchema,
  status: z.enum(ORDER_STATUSES),
  paymentMethod: z.string(),
  shippingMethod: z.string(),
  shippingCents: centsSchema,
  trackingCode: z.string().nullable(),
  customerNote: z.string(),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      quantity: z.number().int().positive(),
      unitPriceCents: centsSchema,
      note: z.string(),
    }),
  ),
});

const messageSchema = z.object({
  id: z.string(),
  name: z.string(),
  contact: z.string(),
  date: isoDateSchema,
  partyDate: isoDateSchema.nullable(),
  theme: z.string(),
  isRead: z.boolean(),
  status: z.enum(MESSAGE_STATUSES),
  internalNotes: z.string(),
  body: z.string(),
});

const instagramPostSchema = z.object({
  id: z.string(),
  illustration: z.enum(ILLUSTRATION_NAMES),
  tone: toneSchema,
  caption: z.string(),
  postedOn: isoDateSchema,
  likes: z.number().int().nonnegative(),
  position: z.number().int().positive().nullable(),
});

export const adminDataSchema = z.object({
  products: z.array(adminProductSchema),
  orders: z.array(orderSchema),
  messages: z.array(messageSchema),
  instagramPosts: z.array(instagramPostSchema),
  instagramSyncedAt: isoDateSchema.nullable(),
});
