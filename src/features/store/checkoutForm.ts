import type { CartLine } from '../../domain/cart';
import type { Product, ProductId } from '../../domain/catalog';
import type { AddressSuggestion, CheckoutItemSubmission, CheckoutSubmission } from './ports';

export interface CheckoutFormState {
  readonly customerName: string;
  readonly customerEmail: string;
  readonly customerPhone: string;
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement: string;
  readonly district: string;
  readonly city: string;
  readonly uf: string;
}

export const INITIAL_CHECKOUT_FORM: CheckoutFormState = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  uf: 'MG',
};

/**
 * Fills in what the CEP determines. The number and complement stay as the customer typed them, and an
 * empty part (CEPs that cover a whole town have no street) keeps whatever is already in the field.
 */
export function applyAddressSuggestion(
  form: CheckoutFormState,
  suggestion: AddressSuggestion,
): CheckoutFormState {
  return {
    ...form,
    street: suggestion.street === '' ? form.street : suggestion.street,
    district: suggestion.district === '' ? form.district : suggestion.district,
    city: suggestion.city,
    uf: suggestion.uf,
  };
}

function resolveLineCustomization(line: CartLine, product: Product): Readonly<Record<string, string>> {
  if (line.customization !== undefined) return line.customization;
  if (line.note === '') return {};
  const firstField = product.customFields?.[0];
  const key = firstField?.key !== undefined && firstField.key !== '' ? firstField.key : 'personalizacao';
  return { [key]: line.note };
}

export function buildCheckoutItems(
  lines: readonly CartLine[],
  findProduct: (productId: ProductId) => Product | undefined,
): readonly CheckoutItemSubmission[] {
  return lines.flatMap((line) => {
    const product = findProduct(line.productId);
    if (product === undefined) return [];
    return [
      {
        productId: product.id,
        quantity: line.quantity,
        expectedUnitPriceCents: product.priceCents,
        customization: resolveLineCustomization(line, product),
      },
    ];
  });
}

export function buildCheckoutSubmission(
  form: CheckoutFormState,
  shippingServiceId: string,
  items: readonly CheckoutItemSubmission[],
): CheckoutSubmission {
  const phone = form.customerPhone.trim();
  const complement = form.complement.trim();
  return {
    customerName: form.customerName.trim(),
    customerEmail: form.customerEmail.trim(),
    customerPhone: phone === '' ? null : phone,
    shippingAddress: {
      cep: form.cep.trim(),
      street: form.street.trim(),
      number: form.number.trim(),
      complement: complement === '' ? null : complement,
      district: form.district.trim(),
      city: form.city.trim(),
      uf: form.uf,
    },
    shippingServiceId,
    items,
  };
}
