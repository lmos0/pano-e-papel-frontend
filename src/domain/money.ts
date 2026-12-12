import type { Brand } from '../shared/brand';
import { ValidationError } from '../shared/errors';

/** Money is always an integer amount of cents (never floating-point reais). */
export type Cents = Brand<number, 'Cents'>;

const CENTS_PER_REAL = 100;
const DECIMAL_INPUT_PATTERN = /^\d+([.,]\d{1,2})?$/;

const BRL_FORMATTER = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function toCents(value: number): Cents {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new ValidationError('Money must be a non-negative integer amount of cents.');
  }
  return value as Cents; // Safe: validated above.
}

export const ZERO_CENTS: Cents = toCents(0);

export function addCents(first: Cents, second: Cents): Cents {
  return toCents(first + second);
}

export function multiplyCents(amount: Cents, quantity: number): Cents {
  return toCents(amount * quantity);
}

export function sumCents(amounts: readonly Cents[]): Cents {
  return amounts.reduce(addCents, ZERO_CENTS);
}

/** Parses what a person types in a price field ("12,50", "12.5", "12") into cents. */
export function parseReais(input: string): Cents | null {
  const trimmed = input.trim();
  if (!DECIMAL_INPUT_PATTERN.test(trimmed)) return null;
  return toCents(Math.round(Number(trimmed.replace(',', '.')) * CENTS_PER_REAL));
}

/** Value for <input type="number">, which always uses a dot ("89.00"). */
export function formatDecimalInput(amount: Cents): string {
  return (amount / CENTS_PER_REAL).toFixed(2);
}

export function formatMoney(amount: Cents): string {
  return BRL_FORMATTER.format(amount / CENTS_PER_REAL);
}
