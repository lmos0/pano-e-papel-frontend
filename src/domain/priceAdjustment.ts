import type { CategoryId, ProductId } from './catalog';
import { toCents, type Cents } from './money';

export const MAX_ADJUSTMENT_PERCENT = 90;
export const MAX_ADJUSTMENT_NOTE_LENGTH = 120;
const CENTS_PER_REAL = 100;
/** "Round to ,90": R$ 98,10 becomes R$ 97,90, never below R$ 0,90. */
const NINETY_CENTS_OFFSET = 10;
const MIN_ROUNDED_PRICE_CENTS = 90;
const PERCENT_BASE = 100;

export type AdjustmentScope = CategoryId | 'all';
export type AdjustmentDirection = 'increase' | 'decrease';

export interface PriceAdjustment {
  readonly scope: AdjustmentScope;
  readonly direction: AdjustmentDirection;
  readonly percent: number;
  readonly shouldRoundToNinety: boolean;
}

export interface PricedProduct {
  readonly id: ProductId;
  readonly name: string;
  readonly categoryId: CategoryId;
  readonly priceCents: Cents;
}

export interface PriceChange {
  readonly productId: ProductId;
  readonly name: string;
  readonly currentCents: Cents;
  readonly newCents: Cents;
}

/** One use of "Reajustar preços", kept in the history (price_adjustments and its items). */
export interface PriceAdjustmentRecord extends PriceAdjustment {
  readonly id: string;
  readonly appliedAt: string;
  /** Optional reason typed by the studio. */
  readonly note: string;
  readonly changes: readonly PriceChange[];
}

function clampPercent(percent: number): number {
  if (!Number.isFinite(percent)) return 0;
  return Math.min(MAX_ADJUSTMENT_PERCENT, Math.max(0, percent));
}

function roundToNinety(cents: number): number {
  return Math.max(
    MIN_ROUNDED_PRICE_CENTS,
    Math.round(cents / CENTS_PER_REAL) * CENTS_PER_REAL - NINETY_CENTS_OFFSET,
  );
}

function adjustedPrice(priceCents: Cents, adjustment: PriceAdjustment): Cents {
  const percent = clampPercent(adjustment.percent);
  const signedPercent = adjustment.direction === 'increase' ? percent : -percent;
  // Multiplying before dividing keeps 75 × 10% at exactly 7.50 instead of 7.4999….
  const adjusted = (priceCents * (PERCENT_BASE + signedPercent)) / PERCENT_BASE;
  return toCents(adjustment.shouldRoundToNinety ? roundToNinety(adjusted) : Math.round(adjusted));
}

export function previewPriceAdjustment(
  products: readonly PricedProduct[],
  adjustment: PriceAdjustment,
): readonly PriceChange[] {
  return products
    .filter((product) => adjustment.scope === 'all' || product.categoryId === adjustment.scope)
    .map((product) => ({
      productId: product.id,
      name: product.name,
      currentCents: product.priceCents,
      newCents: adjustedPrice(product.priceCents, adjustment),
    }));
}

export function hasEffect(changes: readonly PriceChange[]): boolean {
  return changes.some((change) => change.newCents !== change.currentCents);
}

/** Signed percent as stored in price_adjustments: +10 or −5. */
export function signedPercent(adjustment: PriceAdjustment): number {
  const percent = clampPercent(adjustment.percent);
  return adjustment.direction === 'increase' ? percent : -percent;
}
