import { initialProductFormValues, parseProductForm, type ProductFormValues } from './productForm';

const VALID_FORM: ProductFormValues = {
  ...initialProductFormValues(null, 'toppers'),
  name: 'Topper de nuvem',
  price: '72.50',
};

describe('product form', () => {
  it('rejects a product without name or with a zero price', () => {
    const result = parseProductForm({ ...VALID_FORM, name: '  ', price: '0' });

    expect(result).toEqual({ ok: false, error: ['name', 'price'] });
  });

  it('converts the typed price to cents', () => {
    const result = parseProductForm(VALID_FORM);

    expect(result.ok && result.value.priceCents).toBe(7250);
  });

  it('ignores a promotional price that is not below the regular price', () => {
    const result = parseProductForm({ ...VALID_FORM, promoPrice: '80' });

    expect(result.ok && result.value.promoPriceCents).toBeNull();
  });

  it('uses a default prompt when personalization is on but the prompt is empty', () => {
    const result = parseProductForm({ ...VALID_FORM, isCustomizable: true, personalizationPrompt: ' ' });

    expect(result.ok && result.value.personalizationPrompt).toBe('Texto para personalizar');
  });

  it('keeps the production time within the allowed range', () => {
    const result = parseProductForm({ ...VALID_FORM, productionDays: '400' });

    expect(result.ok && result.value.productionDays).toBe(60);
  });
});
