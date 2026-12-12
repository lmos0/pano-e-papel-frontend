import type { ProductFormValues } from './productForm';

export type UpdateProductField = <K extends keyof ProductFormValues>(
  field: K,
  value: ProductFormValues[K],
) => void;

export function isOneOf<T extends string>(options: readonly T[], value: string): value is T {
  return options.some((option) => option === value);
}
