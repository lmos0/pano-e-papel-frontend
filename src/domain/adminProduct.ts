import type { CategoryId, Product, ProductBadge, ProductId } from './catalog';
import type { IllustrationName } from './illustration';
import type { Cents } from './money';

export const MAX_PHOTOS_PER_PRODUCT = 8;
export const MIN_PRODUCTION_DAYS = 1;
export const MAX_PRODUCTION_DAYS = 60;
export const DEFAULT_PRODUCTION_DAYS = 5;
export const DEFAULT_PERSONALIZATION_PROMPT = 'Texto para personalizar';
export const NEW_PRODUCT_TONE = '#F1ECE3';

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
  readonly productionDays: number;
  readonly personalizationPrompt: string | null;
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
  | 'priceCents'
  | 'promoPriceCents'
  | 'productionDays'
  | 'badge'
  | 'personalizationPrompt'
  | 'isActive'
>;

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
    productionDays: product.productionDays,
    personalizationPrompt: product.personalizationPrompt,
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
