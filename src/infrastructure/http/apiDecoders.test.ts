import { decode } from '../storage/decoders';
import {
  adminOrderDecoder,
  adminPriceAdjustmentDecoder,
  adminProductDecoder,
  adminQuoteRequestDecoder,
} from './adminApiDecoders';
import { parseApiConfig } from './apiConfig';
import { R2KeyRegistry } from './r2ImageUploader';
import { publicCatalogDecoder } from './storeApiDecoders';

describe('API config and DTO decoders', () => {
  it('defaults to localhost:3000 in development when VITE_API_BASE_URL is omitted', () => {
    expect(parseApiConfig({ DEV: true }).baseUrl).toBe('http://localhost:3000');
    expect(parseApiConfig({ DEV: false }).baseUrl).toBeNull();
    expect(parseApiConfig({ VITE_API_BASE_URL: 'https://api.panoepapel.com.br/', DEV: false }).baseUrl).toBe(
      'https://api.panoepapel.com.br',
    );
  });

  it('decodes public catalog response with UUID ids, custom fields, and store availability', () => {
    const raw = {
      generatedAt: '2026-12-11T12:00:00.000Z',
      store: { acceptingOrders: false, availability: 'paused', pausedMessage: 'Agenda cheia.' },
      categories: [
        { id: '11111111-1111-4111-8111-111111111101', slug: 'toppers', name: 'Toppers', position: 0 },
      ],
      products: [
        {
          id: '22222222-2222-4222-8222-222222222201',
          categoryId: '11111111-1111-4111-8111-111111111101',
          slug: 'topper-nome',
          name: 'Topper com nome em arame',
          description: 'Feito à mão.',
          highlights: ['Arame prateado'],
          badge: 'Mais pedido',
          priceCents: 8900,
          stock: 10,
          inStock: true,
          productionDays: 7,
          images: [
            {
              id: '44444444-4444-4444-8444-444444444401',
              r2Key: 'media/products/abc.jpg',
              url: 'https://cdn.panoepapel.com.br/media/products/abc.jpg',
              position: 0,
              alt: 'Topper',
            },
          ],
          customFields: [
            {
              key: 'personalizacao',
              label: 'Nome no topper',
              type: 'text',
              required: true,
              maxLength: 120,
              options: [],
              placeholder: 'Ex.: Malu',
              position: 0,
            },
          ],
        },
      ],
    };

    const result = decode(publicCatalogDecoder, raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.store).toEqual({
      acceptingOrders: false,
      availability: 'paused',
      pausedMessage: 'Agenda cheia.',
    });
    expect(result.value.catalog.products[0]).toMatchObject({
      id: '22222222-2222-4222-8222-222222222201',
      priceCents: 8900,
      photoUrl: 'https://cdn.panoepapel.com.br/media/products/abc.jpg',
      personalizationPrompt: 'Nome no topper',
    });
  });

  it('maps backend order statuses, events, address, and requests to frontend domain Order', () => {
    const raw = {
      publicId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      number: 1051,
      status: 'in_production',
      expiresAt: '2026-12-11T12:30:00.000Z',
      customerName: 'Ana Clara',
      customerEmail: 'ana@exemplo.com.br',
      customerPhone: '31999998888',
      shippingAddress: {
        cep: '30130151',
        street: 'Rua das Flores',
        number: '42',
        complement: 'Apto 301',
        district: 'Centro',
        city: 'Belo Horizonte',
        uf: 'MG',
      },
      subtotalCents: 8900,
      shippingCents: 2200,
      totalCents: 11100,
      shippingServiceId: 'sedex',
      shippingServiceName: 'Correios SEDEX',
      shippingQuoteSource: 'fallback',
      shipBy: '2026-12-18',
      melhorEnvioShipmentId: null,
      trackingCode: null,
      refundStatus: 'none',
      createdAt: '2026-12-11T12:00:00.000Z',
      updatedAt: '2026-12-11T12:05:00.000Z',
      items: [
        {
          productId: '22222222-2222-4222-8222-222222222201',
          productName: 'Topper com nome em arame',
          unitPriceCents: 8900,
          quantity: 1,
          customization: [{ key: 'personalizacao', label: 'Nome no topper', value: 'Malu' }],
        },
      ],
      events: [
        {
          fromStatus: 'pending_payment',
          toStatus: 'paid',
          source: 'webhook',
          createdAt: '2026-12-11T12:02:00.000Z',
        },
      ],
      requests: [],
    };

    const result = decode(adminOrderDecoder, raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value).toMatchObject({
      id: '#1051',
      publicId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      status: 'inProduction',
      city: 'Belo Horizonte / MG',
      address: 'Rua das Flores, 42 (Apto 301) · Centro',
      items: [{ name: 'Topper com nome em arame', note: 'Nome no topper: Malu' }],
      history: [{ status: 'paid', source: 'payment' }],
    });
  });

  it('decodes admin products, quote requests, price adjustments, and resolves R2 keys', () => {
    const quoteResult = decode(adminQuoteRequestDecoder, {
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'Paula',
      contact: 'paula@exemplo.com.br',
      contactType: 'email',
      partyDate: '2027-01-20',
      theme: 'Fadas',
      details: 'Quero 20 lembrancinhas',
      status: 'read',
      ownerNotes: 'Respondida',
      createdAt: '2026-12-11T12:00:00.000Z',
      readAt: '2026-12-11T12:10:00.000Z',
      answeredAt: null,
    });
    expect(quoteResult.ok).toBe(true);
    if (quoteResult.ok) {
      expect(quoteResult.value).toMatchObject({ isRead: true, status: 'new', internalNotes: 'Respondida' });
    }

    const adjustmentResult = decode(adminPriceAdjustmentDecoder, {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      percent: -10,
      categoryId: null,
      rounding: 'round_90',
      note: 'Promoção',
      appliedAt: '2026-12-11T12:00:00.000Z',
      items: [
        {
          productId: '22222222-2222-4222-8222-222222222201',
          productName: 'Topper',
          oldPriceCents: 8900,
          newPriceCents: 7990,
        },
      ],
    });
    expect(adjustmentResult.ok).toBe(true);
    if (adjustmentResult.ok) {
      expect(adjustmentResult.value).toMatchObject({
        scope: 'all',
        direction: 'decrease',
        percent: 10,
        shouldRoundToNinety: true,
      });
    }

    const productResult = decode(adminProductDecoder, {
      id: '22222222-2222-4222-8222-222222222201',
      categoryId: '11111111-1111-4111-8111-111111111101',
      slug: 'topper-nome',
      name: 'Topper',
      description: '',
      highlights: [],
      badge: null,
      priceCents: 8900,
      stock: 5,
      productionDays: 7,
      packageSize: { weightGrams: 200, heightCm: 5, widthCm: 20, lengthCm: 25 },
      visible: true,
      images: [
        {
          id: '44444444-4444-4444-8444-444444444401',
          r2Key: 'media/products/hash123.jpg',
          url: 'https://cdn.panoepapel.com.br/media/products/hash123.jpg',
          position: 0,
          alt: 'Topper',
        },
      ],
      customFields: [],
    });
    expect(productResult.ok).toBe(true);
    const registry = new R2KeyRegistry();
    if (productResult.ok) registry.rememberMany(productResult.value.r2KeysByUrl);
    expect(registry.resolve('https://cdn.panoepapel.com.br/media/products/hash123.jpg')).toBe(
      'media/products/hash123.jpg',
    );
  });
});
