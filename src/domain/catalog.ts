import type { Brand } from '../shared/brand';
import { ValidationError } from '../shared/errors';
import type { CustomField } from './customFields';
import type { IllustrationName } from './illustration';
import type { Cents } from './money';

/** Categories are data the studio edits in the panel, so their ids are slugs rather than a closed list. */
export type CategoryId = Brand<string, 'CategoryId'>;

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
}

export const PRODUCT_BADGES = ['Novo', 'Mais pedido', 'Peça única', 'Promoção'] as const;
export type ProductBadge = (typeof PRODUCT_BADGES)[number];

export type ProductId = Brand<string, 'ProductId'>;

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const PRODUCT_ID_PATTERN = SLUG_PATTERN;
const MAX_SLUG_LENGTH = 30;

export function toProductId(raw: string): ProductId {
  if (!SLUG_PATTERN.test(raw)) throw new ValidationError('Invalid product id.');
  return raw as ProductId; // Safe: validated above.
}

export function toCategoryId(raw: string): CategoryId {
  if (!SLUG_PATTERN.test(raw)) throw new ValidationError('Invalid category id.');
  return raw as CategoryId; // Safe: validated above.
}

/** "Topper de nuvem" (already normalized) plus a suffix becomes "topper-de-nuvem-m3k9x". */
function uniqueSlug(normalizedName: string, uniqueSuffix: string, fallback: string): string {
  const slug = normalizedName
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-$/, '');
  return [slug === '' ? fallback : slug, uniqueSuffix].join('-');
}

/** Builds a readable, unique id such as "topper-de-nuvem-m3k9x" from the product name. */
export function createProductId(normalizedName: string, uniqueSuffix: string): ProductId {
  return toProductId(uniqueSlug(normalizedName, uniqueSuffix, 'produto'));
}

export function createCategoryId(normalizedName: string, uniqueSuffix: string): CategoryId {
  return toCategoryId(uniqueSlug(normalizedName, uniqueSuffix, 'categoria'));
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
  /** Cover photo URL from the backend (R2/CDN) when available. */
  readonly photoUrl?: string | null;
  /** Optional highlights list from the backend. */
  readonly highlights?: readonly string[];
  /** Available stock from the backend; undefined in static seed. */
  readonly stock?: number;
  /** Structured customization fields from the backend. */
  readonly customFields?: readonly CustomField[];
}

export interface Catalog {
  readonly categories: readonly Category[];
  readonly products: readonly Product[];
}

/** Turns the value of a <select> back into a known category id. */
export function findCategoryId(categories: readonly Category[], value: string): CategoryId | null {
  return categories.find((category) => category.id === value)?.id ?? null;
}

export function findCategoryName(categories: readonly Category[], categoryId: CategoryId): string {
  return categories.find((category) => category.id === categoryId)?.name ?? '';
}

export function isCustomizable(product: Product): boolean {
  if (product.customFields !== undefined && product.customFields.length > 0) return true;
  return product.personalizationPrompt !== null;
}
