import type { Brand } from '../shared/brand';
import { ValidationError } from '../shared/errors';
import type { IllustrationName } from './illustration';
import type { Cents } from './money';

export const CATEGORY_IDS = ['toppers', 'mesa', 'tecido', 'decoracao'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
}

export const PRODUCT_BADGES = ['Novo', 'Mais pedido', 'Peça única', 'Promoção'] as const;
export type ProductBadge = (typeof PRODUCT_BADGES)[number];

export type ProductId = Brand<string, 'ProductId'>;

export const PRODUCT_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 30;

export function toProductId(raw: string): ProductId {
  if (!PRODUCT_ID_PATTERN.test(raw)) throw new ValidationError('Invalid product id.');
  return raw as ProductId; // Safe: validated above.
}

/** Builds a readable, unique id such as "topper-de-nuvem-m3k9x" from the product name. */
export function createProductId(normalizedName: string, uniqueSuffix: string): ProductId {
  const slug = normalizedName
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-$/, '');
  const parts = slug === '' ? ['produto', uniqueSuffix] : [slug, uniqueSuffix];
  return toProductId(parts.join('-'));
}

export interface Product {
  readonly id: ProductId;
  readonly name: string;
  readonly categoryId: CategoryId;
  readonly priceCents: Cents;
  readonly illustration: IllustrationName;
  readonly tone: string;
  readonly badge: ProductBadge | null;
  /** What the customer is asked to write when ordering; null when the piece is not customizable. */
  readonly personalizationPrompt: string | null;
  readonly productionDays: number;
  readonly description: string;
}

export interface Catalog {
  readonly categories: readonly Category[];
  readonly products: readonly Product[];
}

export function findCategoryName(categories: readonly Category[], categoryId: CategoryId): string {
  return categories.find((category) => category.id === categoryId)?.name ?? '';
}

export function isCustomizable(product: Product): boolean {
  return product.personalizationPrompt !== null;
}
