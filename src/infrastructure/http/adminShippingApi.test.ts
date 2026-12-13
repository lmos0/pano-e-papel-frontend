import { vi } from 'vitest';
import { toCents } from '../../domain/money';
import { DEFAULT_FALLBACK_TABLE_CONFIG, type CustomShippingMethodDraft } from '../../domain/shippingConfig';
import { decode } from '../storage/decoders';
import {
  adminCustomShippingMethodDecoder,
  adminShippingConfigDecoder,
  adminSyncFallbackResponseDecoder,
  buildCustomShippingMethodPayload,
  buildShippingSettingsPatchBody,
  buildSyncFallbackPayload,
} from './adminShippingApi';
import { createHttpAdminGateway } from './httpAdminGateway';
import type { HttpClient } from './httpClient';
import { R2KeyRegistry } from './r2ImageUploader';

const RAW_SHIPPING_CONFIG = {
  melhorEnvioEnabled: true,
  melhorEnvioConfigured: true,
  fallbackTable: {
    weightStepGrams: 500,
    extraWeightStepCents: 350,
    regions: [
      {
        region: 'sudeste',
        label: 'Sudeste (SP, RJ, ES, MG)',
        cepPrefixes: ['0', '1', '2', '3'],
        pacBaseCents: 2190,
        pacDays: 6,
        sedexBaseCents: 3490,
        sedexDays: 3,
      },
      {
        region: 'sul',
        label: 'Sul (PR, SC, RS)',
        cepPrefixes: ['8', '9'],
        pacBaseCents: 2690,
        pacDays: 7,
        sedexBaseCents: 4190,
        sedexDays: 3,
      },
      {
        region: 'centro_oeste',
        label: 'Centro-Oeste (DF, GO, TO, MT, MS)',
        cepPrefixes: ['7'],
        pacBaseCents: 2890,
        pacDays: 8,
        sedexBaseCents: 4490,
        sedexDays: 4,
      },
      {
        region: 'nordeste',
        label: 'Nordeste (BA, SE, PE, AL, PB, RN, CE, PI, MA)',
        cepPrefixes: ['4', '5'],
        pacBaseCents: 3390,
        pacDays: 10,
        sedexBaseCents: 5290,
        sedexDays: 5,
      },
      {
        region: 'norte',
        label: 'Norte (PA, AP, AM, RR, AC, RO)',
        cepPrefixes: ['6'],
        pacBaseCents: 3890,
        pacDays: 12,
        sedexBaseCents: 5990,
        sedexDays: 6,
      },
    ],
  },
  pickup: {
    enabled: true,
    name: 'Retirada no ateliê',
    priceCents: 0,
    carrierDays: 0,
    instructions: 'Segunda a sexta, 9h às 17h.',
    address: {
      cep: '30130151',
      street: 'Rua Pernambuco',
      number: '1000',
      complement: 'Sala 3',
      district: 'Savassi',
      city: 'Belo Horizonte',
      uf: 'MG',
    },
  },
  customMethods: [
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'Motoboy BH',
      description: 'Região central',
      priceCents: 1800,
      carrierDays: 1,
      cepRanges: [{ start: '30000000', end: '30999999' }],
      enabled: true,
      position: 0,
      createdAt: '2026-12-13T10:00:00.000Z',
      updatedAt: '2026-12-13T10:00:00.000Z',
    },
  ],
  updatedAt: '2026-12-13T10:00:00.000Z',
};

describe('admin shipping HTTP decoders and gateway payloads', () => {
  it('decodes AdminShippingConfig and rejects invalid UF or region', () => {
    const decoded = decode(adminShippingConfigDecoder, RAW_SHIPPING_CONFIG);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.value.melhorEnvioConfigured).toBe(true);
      expect(decoded.value.pickup.address?.uf).toBe('MG');
      expect(decoded.value.customMethods[0]?.name).toBe('Motoboy BH');
    }

    const invalidPickup = {
      ...RAW_SHIPPING_CONFIG,
      pickup: {
        ...RAW_SHIPPING_CONFIG.pickup,
        address: { ...RAW_SHIPPING_CONFIG.pickup.address, uf: 'ZZ' },
      },
    };
    expect(decode(adminShippingConfigDecoder, invalidPickup).ok).toBe(false);

    const invalidMethod = { ...RAW_SHIPPING_CONFIG.customMethods[0], priceCents: -10 };
    expect(decode(adminCustomShippingMethodDecoder, invalidMethod).ok).toBe(false);
  });

  it('builds strict backend payloads without read-only fields like label and cepPrefixes', () => {
    const patchBody = buildShippingSettingsPatchBody({
      fallbackTable: DEFAULT_FALLBACK_TABLE_CONFIG,
    });
    expect(Object.keys(patchBody)).toEqual(['fallbackTable']);
    const regions = (patchBody['fallbackTable'] as { regions: readonly Record<string, unknown>[] }).regions;
    expect(regions).toHaveLength(5);
    expect(Object.keys(regions[0] ?? {}).toSorted()).toEqual([
      'pacBaseCents',
      'pacDays',
      'region',
      'sedexBaseCents',
      'sedexDays',
    ]);

    const draft: CustomShippingMethodDraft = {
      name: 'Motoboy BH',
      description: null,
      priceCents: toCents(1_500),
      carrierDays: 1,
      cepRanges: [{ start: '30000000', end: '30999999' }],
      enabled: true,
    };
    expect(buildCustomShippingMethodPayload(draft)).toEqual({
      name: 'Motoboy BH',
      description: null,
      priceCents: 1500,
      carrierDays: 1,
      cepRanges: [{ start: '30000000', end: '30999999' }],
      enabled: true,
    });
  });

  it('calls the backend admin shipping routes with the expected methods and bodies', async () => {
    const requestJson = vi
      .fn()
      .mockImplementation((path: string, decoder: (raw: unknown, p: string) => unknown) => {
        if (path === '/admin/shipping/settings') return Promise.resolve(decoder(RAW_SHIPPING_CONFIG, '$'));
        if (path === '/admin/shipping/fallback/sync') {
          return Promise.resolve(
            decoder(
              {
                applied: true,
                originCep: '30130151',
                fallbackTable: RAW_SHIPPING_CONFIG.fallbackTable,
                config: RAW_SHIPPING_CONFIG,
              },
              '$',
            ),
          );
        }
        return Promise.resolve(decoder(RAW_SHIPPING_CONFIG.customMethods[0], '$'));
      });
    const requestVoid = vi.fn().mockResolvedValue(undefined);
    const http: HttpClient = {
      requestJson,
      requestText: vi.fn(),
      requestVoid,
    };
    const gateway = createHttpAdminGateway(http, new R2KeyRegistry());

    await gateway.patchShippingSettings({ melhorEnvioEnabled: false });
    expect(requestJson).toHaveBeenCalledWith('/admin/shipping/settings', adminShippingConfigDecoder, {
      method: 'PATCH',
      body: { melhorEnvioEnabled: false },
    });

    const draft: CustomShippingMethodDraft = {
      name: 'Motoboy BH',
      description: 'Região central',
      priceCents: toCents(1_800),
      carrierDays: 1,
      cepRanges: [{ start: '30000000', end: '30999999' }],
      enabled: true,
    };
    await gateway.createShippingMethod(draft);
    expect(requestJson).toHaveBeenCalledWith('/admin/shipping/methods', adminCustomShippingMethodDecoder, {
      method: 'POST',
      body: buildCustomShippingMethodPayload(draft),
    });

    await gateway.updateShippingMethod('method-1', draft);
    expect(requestJson).toHaveBeenCalledWith(
      '/admin/shipping/methods/method-1',
      adminCustomShippingMethodDecoder,
      {
        method: 'PUT',
        body: buildCustomShippingMethodPayload(draft),
      },
    );

    await gateway.toggleShippingMethod('method-1', false);
    expect(requestJson).toHaveBeenCalledWith(
      '/admin/shipping/methods/method-1',
      adminCustomShippingMethodDecoder,
      {
        method: 'PATCH',
        body: { enabled: false },
      },
    );

    await gateway.deleteShippingMethod('method-1');
    expect(requestVoid).toHaveBeenCalledWith('/admin/shipping/methods/method-1', { method: 'DELETE' });

    const abortController = new AbortController();
    const syncResult = await gateway.syncFallbackTable(
      { weightStepGrams: 750, apply: true },
      abortController.signal,
    );
    expect(requestJson).toHaveBeenCalledWith(
      '/admin/shipping/fallback/sync',
      adminSyncFallbackResponseDecoder,
      {
        method: 'POST',
        body: buildSyncFallbackPayload({ weightStepGrams: 750, apply: true }),
        signal: abortController.signal,
      },
    );
    expect(syncResult.applied).toBe(true);
    expect(syncResult.originCep).toBe('30130151');
    expect(buildSyncFallbackPayload({ apply: false })).toEqual({ apply: false });
  });
});
