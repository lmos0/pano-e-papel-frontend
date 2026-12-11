import type { ProductId } from './catalog';
import { multiplyCents, sumCents, type Cents } from './money';

export const MIN_LINE_QUANTITY = 1;
export const MAX_LINE_QUANTITY = 50;

export interface CartLine {
  /** Same product with different personalization notes are different lines. */
  readonly key: string;
  readonly productId: ProductId;
  readonly quantity: number;
  readonly note: string;
}

export type Cart = readonly CartLine[];

export function clampQuantity(quantity: number): number {
  return Math.min(MAX_LINE_QUANTITY, Math.max(MIN_LINE_QUANTITY, Math.trunc(quantity)));
}

function lineKey(productId: ProductId, note: string): string {
  return `${productId}|${note}`;
}

export function addToCart(cart: Cart, productId: ProductId, quantity: number, note: string): Cart {
  const key = lineKey(productId, note.trim());
  const existing = cart.find((line) => line.key === key);
  if (existing === undefined) {
    return [...cart, { key, productId, quantity: clampQuantity(quantity), note: note.trim() }];
  }
  return cart.map((line) =>
    line.key === key ? { ...line, quantity: clampQuantity(line.quantity + quantity) } : line,
  );
}

/** Applies a +1/-1 step; a line that drops below the minimum leaves the cart. */
export function changeLineQuantity(cart: Cart, key: string, delta: number): Cart {
  return cart.flatMap((line) => {
    if (line.key !== key) return [line];
    const quantity = line.quantity + delta;
    if (quantity < MIN_LINE_QUANTITY) return [];
    return [{ ...line, quantity: clampQuantity(quantity) }];
  });
}

export function removeLine(cart: Cart, key: string): Cart {
  return cart.filter((line) => line.key !== key);
}

export function cartItemCount(cart: Cart): number {
  return cart.reduce((count, line) => count + line.quantity, 0);
}

export function cartSubtotal(cart: Cart, priceOf: (productId: ProductId) => Cents): Cents {
  return sumCents(cart.map((line) => multiplyCents(priceOf(line.productId), line.quantity)));
}
