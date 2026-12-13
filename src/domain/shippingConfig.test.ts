import { toCents } from './money';
import {
  applyShippingSettingsPatch,
  canAddCustomShippingMethod,
  DEFAULT_ADMIN_SHIPPING_CONFIG,
  formatCep,
  formatCepRange,
  MAX_CUSTOM_SHIPPING_METHODS,
  nextCustomMethodPosition,
  normalizeCepDigits,
  parseBrazilianUfValue,
  removeCustomShippingMethod,
  upsertCustomShippingMethod,
  validateCepRangeInput,
  type CustomShippingMethod,
} from './shippingConfig';

function sampleMethod(overrides: Partial<CustomShippingMethod> = {}): CustomShippingMethod {
  return {
    id: 'm1',
    name: 'Motoboy BH',
    description: 'Entrega local',
    priceCents: toCents(1_500),
    carrierDays: 1,
    cepRanges: [{ start: '30000000', end: '30999999' }],
    enabled: true,
    position: 0,
    createdAt: '2026-12-10T15:00:00.000Z',
    updatedAt: '2026-12-10T15:00:00.000Z',
    ...overrides,
  };
}

describe('shippingConfig domain', () => {
  it('normalizes and formats 8-digit Brazilian CEPs and ranges', () => {
    expect(normalizeCepDigits('30.130-151')).toBe('30130151');
    expect(formatCep('30130151')).toBe('30130-151');
    expect(formatCep('123')).toBe('123');
    expect(formatCepRange({ start: '30000000', end: '30999999' })).toBe('30000-000 a 30999-999');
    expect(formatCepRange({ start: '30130151', end: '30130151' })).toBe('30130-151');
  });

  it('validates CEP ranges and rejects reversed or malformed ranges', () => {
    expect(validateCepRangeInput('30000-000', '30999-999')).toEqual({
      ok: true,
      value: { start: '30000000', end: '30999999' },
    });
    expect(validateCepRangeInput('30999-999', '30000-000').ok).toBe(false);
    expect(validateCepRangeInput('3000', '30999-999').ok).toBe(false);
  });

  it('parses Brazilian UF case-insensitively and rejects unknown codes', () => {
    expect(parseBrazilianUfValue(' mg ')).toBe('MG');
    expect(parseBrazilianUfValue('XX')).toBeNull();
  });

  it('patches settings and manages custom shipping methods immutably', () => {
    const patched = applyShippingSettingsPatch(
      DEFAULT_ADMIN_SHIPPING_CONFIG,
      { melhorEnvioEnabled: false },
      '2026-12-13T10:00:00.000Z',
    );
    expect(patched.melhorEnvioEnabled).toBe(false);
    expect(patched.updatedAt).toBe('2026-12-13T10:00:00.000Z');

    const first = sampleMethod({ id: 'm1', position: 0 });
    const second = sampleMethod({ id: 'm2', name: 'Frete fixo', position: 1 });
    const withTwo = upsertCustomShippingMethod([first], second);
    expect(withTwo).toHaveLength(2);
    expect(nextCustomMethodPosition(withTwo)).toBe(2);

    const updated = upsertCustomShippingMethod(withTwo, { ...first, name: 'Motoboy Centro' });
    expect(updated[0]?.name).toBe('Motoboy Centro');
    expect(removeCustomShippingMethod(updated, 'm1')).toEqual([second]);
  });

  it('enforces the maximum custom shipping method limit', () => {
    const full = Array.from({ length: MAX_CUSTOM_SHIPPING_METHODS }, (_, index) =>
      sampleMethod({ id: `m-${index}`, position: index }),
    );
    expect(canAddCustomShippingMethod(full.slice(0, MAX_CUSTOM_SHIPPING_METHODS - 1))).toBe(true);
    expect(canAddCustomShippingMethod(full)).toBe(false);
  });
});
