/** Personalization fields the customer fills in on the product page (product_custom_fields). */
export const CUSTOM_FIELD_TYPES = ['text', 'textarea', 'select'] as const;
export type CustomFieldType = (typeof CUSTOM_FIELD_TYPES)[number];

export const MAX_CUSTOM_FIELDS_PER_PRODUCT = 5;
export const MAX_CUSTOM_FIELD_LENGTH = 500;
export const DEFAULT_TEXT_MAX_LENGTH = 40;
export const DEFAULT_TEXTAREA_MAX_LENGTH = 200;
export const MIN_SELECT_OPTIONS = 2;

export interface CustomField {
  readonly id: string;
  /** Stable slug key used by the backend checkout API (optional in local seed). */
  readonly key?: string;
  readonly label: string;
  readonly type: CustomFieldType;
  readonly isRequired: boolean;
  /** Character limit for text fields; null for lists. */
  readonly maxLength: number | null;
  /** Choices of a list; empty for text fields. */
  readonly options: readonly string[];
  /** Example shown inside the empty field. */
  readonly placeholder: string;
}

export function hasLengthLimit(type: CustomFieldType): boolean {
  return type !== 'select';
}

export function defaultMaxLength(type: CustomFieldType): number | null {
  if (type === 'text') return DEFAULT_TEXT_MAX_LENGTH;
  if (type === 'textarea') return DEFAULT_TEXTAREA_MAX_LENGTH;
  return null;
}

export function isCustomizableProduct(product: { readonly customFields: readonly CustomField[] }): boolean {
  return product.customFields.length > 0;
}
