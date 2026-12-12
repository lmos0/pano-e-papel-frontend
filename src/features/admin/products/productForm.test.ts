import { toCategoryId } from '../../../domain/catalog';
import { newCustomFieldFormValues, type CustomFieldFormValues } from './customFieldForm';
import { initialProductFormValues, parseProductForm, type ProductFormValues } from './productForm';

const VALID_FORM: ProductFormValues = {
  ...initialProductFormValues(null, toCategoryId('toppers')),
  name: 'Topper de nuvem',
  price: '72.50',
};

function customField(changes: Partial<CustomFieldFormValues>): CustomFieldFormValues {
  return { ...newCustomFieldFormValues('campo-1'), ...changes };
}

describe('product form', () => {
  it('rejects a product without name or with a zero price', () => {
    const result = parseProductForm({ ...VALID_FORM, name: '  ', price: '0' });

    expect(result).toEqual({ ok: false, error: { fields: ['name', 'price'], customFieldIds: [] } });
  });

  it('converts the typed price to cents', () => {
    const result = parseProductForm(VALID_FORM);

    expect(result.ok && result.value.priceCents).toBe(7250);
  });

  it('ignores a promotional price that is not below the regular price', () => {
    const result = parseProductForm({ ...VALID_FORM, promoPrice: '80' });

    expect(result.ok && result.value.promoPriceCents).toBeNull();
  });

  it('keeps the production time, stock and package within the allowed ranges', () => {
    const result = parseProductForm({
      ...VALID_FORM,
      productionDays: '400',
      stockUnits: '-3',
      weightGrams: '',
      heightCm: '250',
    });

    expect(result.ok && result.value).toMatchObject({
      productionDays: 60,
      stockUnits: 0,
      packageSize: { weightGrams: 200, heightCm: 100 },
    });
  });

  it('keeps one highlight per non-empty line', () => {
    const result = parseProductForm({ ...VALID_FORM, highlights: 'Feito à mão\n\n  Arame prateado  \n' });

    expect(result.ok && result.value.highlights).toEqual(['Feito à mão', 'Arame prateado']);
  });

  it('points out personalization fields without a label or lists with a single option', () => {
    const result = parseProductForm({
      ...VALID_FORM,
      customFields: [
        customField({ id: 'sem-rotulo', label: ' ' }),
        customField({ id: 'lista-curta', label: 'Cor', type: 'select', options: 'Rosa\n' }),
        customField({ id: 'ok', label: 'Nome' }),
      ],
    });

    expect(result).toEqual({
      ok: false,
      error: { fields: [], customFieldIds: ['sem-rotulo', 'lista-curta'] },
    });
  });

  it('builds personalization fields with options for lists and a limit for texts', () => {
    const result = parseProductForm({
      ...VALID_FORM,
      customFields: [
        customField({ id: 'nome', label: ' Nome no topper ', maxLength: '900', placeholder: 'Malu' }),
        customField({ id: 'cor', label: 'Cor', type: 'select', options: 'Rosa\nAzul', isRequired: false }),
      ],
    });

    expect(result.ok && result.value.customFields).toEqual([
      {
        id: 'nome',
        label: 'Nome no topper',
        type: 'text',
        isRequired: true,
        maxLength: 500,
        options: [],
        placeholder: 'Malu',
      },
      {
        id: 'cor',
        label: 'Cor',
        type: 'select',
        isRequired: false,
        maxLength: null,
        options: ['Rosa', 'Azul'],
        placeholder: '',
      },
    ]);
  });
});
