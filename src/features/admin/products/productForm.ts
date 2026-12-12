import {
  DEFAULT_PACKAGE,
  DEFAULT_PRODUCTION_DAYS,
  DEFAULT_STOCK_UNITS,
  MAX_HIGHLIGHTS,
  MAX_PACKAGE_SIDE_CM,
  MAX_PACKAGE_WEIGHT_GRAMS,
  MAX_PRODUCTION_DAYS,
  MAX_STOCK_UNITS,
  MIN_PRODUCTION_DAYS,
  type AdminProduct,
  type PackageSize,
  type ProductDetails,
} from '../../../domain/adminProduct';
import type { CategoryId, ProductBadge } from '../../../domain/catalog';
import { formatDecimalInput, parseReais, type Cents } from '../../../domain/money';
import { err, ok, type Result } from '../../../shared/result';
import {
  parseCustomFields,
  splitLines,
  toCustomFieldFormValues,
  type CustomFieldFormValues,
} from './customFieldForm';

export interface ProductFormValues {
  readonly name: string;
  readonly categoryId: CategoryId;
  readonly description: string;
  /** One highlight per line. */
  readonly highlights: string;
  readonly price: string;
  readonly promoPrice: string;
  readonly stockUnits: string;
  readonly productionDays: string;
  readonly weightGrams: string;
  readonly heightCm: string;
  readonly widthCm: string;
  readonly lengthCm: string;
  readonly badge: ProductBadge | '';
  readonly customFields: readonly CustomFieldFormValues[];
  readonly isActive: boolean;
}

export type ProductFormField = 'name' | 'price';

export interface ProductFormErrors {
  readonly fields: readonly ProductFormField[];
  /** Personalization fields without a label, or lists with fewer than two options. */
  readonly customFieldIds: readonly string[];
}

export const NO_PRODUCT_FORM_ERRORS: ProductFormErrors = { fields: [], customFieldIds: [] };

export function hasErrors(errors: ProductFormErrors): boolean {
  return errors.fields.length > 0 || errors.customFieldIds.length > 0;
}

function packageValues(
  size: PackageSize,
): Pick<ProductFormValues, 'weightGrams' | 'heightCm' | 'widthCm' | 'lengthCm'> {
  return {
    weightGrams: String(size.weightGrams),
    heightCm: String(size.heightCm),
    widthCm: String(size.widthCm),
    lengthCm: String(size.lengthCm),
  };
}

export function initialProductFormValues(
  product: AdminProduct | null,
  defaultCategory: CategoryId,
): ProductFormValues {
  if (product === null) {
    return {
      name: '',
      categoryId: defaultCategory,
      description: '',
      highlights: '',
      price: '',
      promoPrice: '',
      stockUnits: String(DEFAULT_STOCK_UNITS),
      productionDays: String(DEFAULT_PRODUCTION_DAYS),
      ...packageValues(DEFAULT_PACKAGE),
      badge: '',
      customFields: [],
      isActive: true,
    };
  }
  return {
    name: product.name,
    categoryId: product.categoryId,
    description: product.description,
    highlights: product.highlights.join('\n'),
    price: formatDecimalInput(product.priceCents),
    promoPrice: product.promoPriceCents === null ? '' : formatDecimalInput(product.promoPriceCents),
    stockUnits: String(product.stockUnits),
    productionDays: String(product.productionDays),
    ...packageValues(product.packageSize),
    badge: product.badge ?? '',
    customFields: product.customFields.map(toCustomFieldFormValues),
    isActive: product.isActive,
  };
}

/** Number fields fall back to a default when empty and are kept within their limits. */
function parseWholeNumber(input: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(input, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function parsePackage(values: ProductFormValues): PackageSize {
  return {
    weightGrams: parseWholeNumber(
      values.weightGrams,
      DEFAULT_PACKAGE.weightGrams,
      1,
      MAX_PACKAGE_WEIGHT_GRAMS,
    ),
    heightCm: parseWholeNumber(values.heightCm, DEFAULT_PACKAGE.heightCm, 1, MAX_PACKAGE_SIDE_CM),
    widthCm: parseWholeNumber(values.widthCm, DEFAULT_PACKAGE.widthCm, 1, MAX_PACKAGE_SIDE_CM),
    lengthCm: parseWholeNumber(values.lengthCm, DEFAULT_PACKAGE.lengthCm, 1, MAX_PACKAGE_SIDE_CM),
  };
}

/** A promotional price only makes sense below the regular one; anything else is dropped. */
function parsePromoPrice(input: string, priceCents: Cents): Cents | null {
  const promoPriceCents = parseReais(input);
  if (promoPriceCents === null || promoPriceCents === 0) return null;
  return promoPriceCents < priceCents ? promoPriceCents : null;
}

const PRODUCT_FORM_FIELDS: readonly ProductFormField[] = ['name', 'price'];

export function parseProductForm(values: ProductFormValues): Result<ProductDetails, ProductFormErrors> {
  const name = values.name.trim();
  const priceCents = parseReais(values.price);
  const customFields = parseCustomFields(values.customFields);
  const isValidByField: Readonly<Record<ProductFormField, boolean>> = {
    name: name !== '',
    price: priceCents !== null && priceCents > 0,
  };
  const errors: ProductFormErrors = {
    fields: PRODUCT_FORM_FIELDS.filter((field) => !isValidByField[field]),
    customFieldIds: customFields.ok ? [] : customFields.error,
  };
  if (priceCents === null || !customFields.ok || hasErrors(errors)) return err(errors);

  return ok({
    name,
    categoryId: values.categoryId,
    description: values.description.trim(),
    highlights: splitLines(values.highlights).slice(0, MAX_HIGHLIGHTS),
    priceCents,
    promoPriceCents: parsePromoPrice(values.promoPrice, priceCents),
    stockUnits: parseWholeNumber(values.stockUnits, 0, 0, MAX_STOCK_UNITS),
    productionDays: parseWholeNumber(
      values.productionDays,
      DEFAULT_PRODUCTION_DAYS,
      MIN_PRODUCTION_DAYS,
      MAX_PRODUCTION_DAYS,
    ),
    packageSize: parsePackage(values),
    badge: values.badge === '' ? null : values.badge,
    customFields: customFields.value,
    isActive: values.isActive,
  });
}
