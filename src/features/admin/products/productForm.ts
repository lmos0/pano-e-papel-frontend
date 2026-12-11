import { z } from 'zod';
import {
  DEFAULT_PERSONALIZATION_PROMPT,
  DEFAULT_PRODUCTION_DAYS,
  MAX_PRODUCTION_DAYS,
  MIN_PRODUCTION_DAYS,
  type AdminProduct,
  type ProductDetails,
} from '../../../domain/adminProduct';
import { CATEGORY_IDS, PRODUCT_BADGES, type CategoryId, type ProductBadge } from '../../../domain/catalog';
import { formatDecimalInput, parseReais } from '../../../domain/money';
import { err, ok, type Result } from '../../../shared/result';

export interface ProductFormValues {
  readonly name: string;
  readonly categoryId: CategoryId;
  readonly description: string;
  readonly price: string;
  readonly promoPrice: string;
  readonly productionDays: string;
  readonly badge: ProductBadge | '';
  readonly isCustomizable: boolean;
  readonly personalizationPrompt: string;
  readonly isActive: boolean;
}

export type ProductFormField = 'name' | 'price';

export function initialProductFormValues(
  product: AdminProduct | null,
  defaultCategory: CategoryId,
): ProductFormValues {
  if (product === null) {
    return {
      name: '',
      categoryId: defaultCategory,
      description: '',
      price: '',
      promoPrice: '',
      productionDays: String(DEFAULT_PRODUCTION_DAYS),
      badge: '',
      isCustomizable: false,
      personalizationPrompt: '',
      isActive: true,
    };
  }
  return {
    name: product.name,
    categoryId: product.categoryId,
    description: product.description,
    price: formatDecimalInput(product.priceCents),
    promoPrice: product.promoPriceCents === null ? '' : formatDecimalInput(product.promoPriceCents),
    productionDays: String(product.productionDays),
    badge: product.badge ?? '',
    isCustomizable: product.personalizationPrompt !== null,
    personalizationPrompt: product.personalizationPrompt ?? '',
    isActive: product.isActive,
  };
}

function parseProductionDays(input: string): number {
  const days = Number.parseInt(input, 10);
  if (Number.isNaN(days)) return DEFAULT_PRODUCTION_DAYS;
  return Math.min(MAX_PRODUCTION_DAYS, Math.max(MIN_PRODUCTION_DAYS, days));
}

const productFormSchema = z.object({
  name: z.string().trim().min(1),
  categoryId: z.enum(CATEGORY_IDS),
  description: z.string().trim(),
  price: z.string().transform((input, context) => {
    const cents = parseReais(input);
    if (cents === null || cents === 0) {
      context.addIssue({ code: 'custom', message: 'Price must be greater than zero.' });
      return z.NEVER;
    }
    return cents;
  }),
  promoPrice: z.string().transform(parseReais),
  productionDays: z.string().transform(parseProductionDays),
  badge: z.union([z.enum(PRODUCT_BADGES), z.literal('')]).transform((badge) => (badge === '' ? null : badge)),
  isCustomizable: z.boolean(),
  personalizationPrompt: z.string().trim(),
  isActive: z.boolean(),
});

function isProductFormField(value: unknown): value is ProductFormField {
  return value === 'name' || value === 'price';
}

const FIELD_ORDER: readonly ProductFormField[] = ['name', 'price'];

export function parseProductForm(
  values: ProductFormValues,
): Result<ProductDetails, readonly ProductFormField[]> {
  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    const invalid = new Set(parsed.error.issues.map((issue) => issue.path[0]).filter(isProductFormField));
    return err(FIELD_ORDER.filter((field) => invalid.has(field)));
  }
  const form = parsed.data;
  // A promotional price only makes sense below the regular one.
  const isPromoValid = form.promoPrice !== null && form.promoPrice > 0 && form.promoPrice < form.price;
  const prompt =
    form.personalizationPrompt === '' ? DEFAULT_PERSONALIZATION_PROMPT : form.personalizationPrompt;
  return ok({
    name: form.name,
    categoryId: form.categoryId,
    description: form.description,
    priceCents: form.price,
    promoPriceCents: isPromoValid ? form.promoPrice : null,
    productionDays: form.productionDays,
    badge: form.badge,
    personalizationPrompt: form.isCustomizable ? prompt : null,
    isActive: form.isActive,
  });
}
