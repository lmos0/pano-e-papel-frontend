import type { CategoryId, Product, ProductBadge, ProductId } from './catalog';
import { DEFAULT_TEXT_MAX_LENGTH, type CustomField } from './customFields';
import type { IllustrationName } from './illustration';
import type { Cents } from './money';

export const MAX_PHOTOS_PER_PRODUCT = 8;
export const MIN_PRODUCTION_DAYS = 1;
export const MAX_PRODUCTION_DAYS = 60;
export const DEFAULT_PRODUCTION_DAYS = 5;
export const MAX_HIGHLIGHTS = 6;
export const MAX_STOCK_UNITS = 9_999;
export const DEFAULT_STOCK_UNITS = 10;
export const MAX_PACKAGE_WEIGHT_GRAMS = 30_000;
export const MAX_PACKAGE_SIDE_CM = 100;
export const NEW_PRODUCT_TONE = '#F1ECE3';

/** Weight and size of the packed piece, used to quote shipping. */
export interface PackageSize {
  readonly weightGrams: number;
  readonly heightCm: number;
  readonly widthCm: number;
  readonly lengthCm: number;
}

export const DEFAULT_PACKAGE: PackageSize = { weightGrams: 200, heightCm: 5, widthCm: 20, lengthCm: 25 };

/** The product as the studio manages it: the store catalog plus stock-keeping fields. */
export interface AdminProduct {
  readonly id: ProductId;
  readonly name: string;
  readonly categoryId: CategoryId;
  readonly priceCents: Cents;
  readonly promoPriceCents: Cents | null;
  /** Placeholder artwork; products created in the panel have none and rely on photos. */
  readonly illustration: IllustrationName | null;
  readonly tone: string;
  readonly description: string;
  /** Checklist on the product page. */
  readonly highlights: readonly string[];
  readonly stockUnits: number;
  readonly productionDays: number;
  readonly packageSize: PackageSize;
  readonly customFields: readonly CustomField[];
  readonly badge: ProductBadge | null;
  readonly isActive: boolean;
  /** Image data URLs; the first one is the cover in the store. */
  readonly photos: readonly string[];
}

/** Fields the editor form can change. */
export type ProductDetails = Pick<
  AdminProduct,
  | 'name'
  | 'categoryId'
  | 'description'
  | 'highlights'
  | 'priceCents'
  | 'promoPriceCents'
  | 'stockUnits'
  | 'productionDays'
  | 'packageSize'
  | 'badge'
  | 'customFields'
  | 'isActive'
>;

/** The catalog seed has a single personalization prompt; the panel turns it into one text field. */
function customFieldsFrom(product: Product): readonly CustomField[] {
  if (product.personalizationPrompt === null) return [];
  return [
    {
      id: `${product.id}-campo-1`,
      label: product.personalizationPrompt,
      type: 'text',
      isRequired: true,
      maxLength: DEFAULT_TEXT_MAX_LENGTH,
      options: [],
      placeholder: '',
    },
  ];
}

export function toAdminProduct(product: Product): AdminProduct {
  return {
    id: product.id,
    name: product.name,
    categoryId: product.categoryId,
    priceCents: product.priceCents,
    promoPriceCents: null,
    illustration: product.illustration,
    tone: product.tone,
    description: product.description,
    highlights: [],
    stockUnits: DEFAULT_STOCK_UNITS,
    productionDays: product.productionDays,
    packageSize: DEFAULT_PACKAGE,
    customFields: customFieldsFrom(product),
    badge: product.badge,
    isActive: true,
    photos: [],
  };
}

export function applyProductDetails(product: AdminProduct, details: ProductDetails): AdminProduct {
  return { ...product, ...details };
}

export function remainingPhotoSlots(photos: readonly string[]): number {
  return Math.max(0, MAX_PHOTOS_PER_PRODUCT - photos.length);
}

export function removePhoto(photos: readonly string[], index: number): readonly string[] {
  return photos.filter((_, photoIndex) => photoIndex !== index);
}

export function moveToCover(photos: readonly string[], index: number): readonly string[] {
  const photo = photos[index];
  if (photo === undefined) return photos;
  return [photo, ...removePhoto(photos, index)];
}

/** Quantities that come back when an order is cancelled or a returned piece is fit to sell again. */
export function restock(
  products: readonly AdminProduct[],
  items: readonly { readonly productId: string; readonly quantity: number }[],
): readonly AdminProduct[] {
  if (items.length === 0) return products;
  return products.map((product) => {
    const returned = items
      .filter((item) => item.productId === product.id)
      .reduce((total, item) => total + item.quantity, 0);
    if (returned === 0) return product;
    return { ...product, stockUnits: Math.min(MAX_STOCK_UNITS, product.stockUnits + returned) };
  });
}
