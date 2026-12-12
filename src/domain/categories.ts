import { err, ok, type Result } from '../shared/result';
import type { Category, CategoryId } from './catalog';

export const MAX_CATEGORY_NAME_LENGTH = 40;

export type CategoryMoveDirection = -1 | 1;

export type CategoryNameError = 'empty' | 'too_long' | 'duplicate';

/** Trims the name and refuses blanks, overly long names and names another category already uses. */
export function validateCategoryName(
  categories: readonly Category[],
  name: string,
  ignoredId: CategoryId | null,
): Result<string, CategoryNameError> {
  const trimmed = name.trim();
  if (trimmed === '') return err('empty');
  if (trimmed.length > MAX_CATEGORY_NAME_LENGTH) return err('too_long');
  const lowerCased = trimmed.toLocaleLowerCase('pt-BR');
  const isTaken = categories.some(
    (category) => category.id !== ignoredId && category.name.toLocaleLowerCase('pt-BR') === lowerCased,
  );
  return isTaken ? err('duplicate') : ok(trimmed);
}

export function renameCategory(
  categories: readonly Category[],
  categoryId: CategoryId,
  name: string,
): readonly Category[] {
  return categories.map((category) => (category.id === categoryId ? { ...category, name } : category));
}

/** The order of the list is the order of the store menu. */
export function moveCategory(
  categories: readonly Category[],
  categoryId: CategoryId,
  direction: CategoryMoveDirection,
): readonly Category[] {
  const from = categories.findIndex((category) => category.id === categoryId);
  const to = from + direction;
  const moving = categories[from];
  const displaced = categories[to];
  if (from < 0 || moving === undefined || displaced === undefined) return categories;
  return categories.with(from, displaced).with(to, moving);
}

export function countProductsInCategory(
  products: readonly { readonly categoryId: CategoryId }[],
  categoryId: CategoryId,
): number {
  return products.filter((product) => product.categoryId === categoryId).length;
}
