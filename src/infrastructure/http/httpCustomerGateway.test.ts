import { toOrderPublicId } from '../../domain/customerOrders';
import { createHttpClient } from './httpClient';
import { createHttpCustomerAccountGateway, createHttpOrderTrackingGateway } from './httpCustomerGateway';

const API_BASE_URL = 'https://api.exemplo.com.br';
const PUBLIC_ID = toOrderPublicId('5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b');

/** The backend's public order DTO, with fields the customer pages ignore. */
const ORDER_DTO = {
  publicId: PUBLIC_ID,
  number: 1042,
  status: 'in_production',
  expiresAt: '2026-12-08T15:00:00.000Z',
  customerName: 'Alice Souza',
  customerEmail: 'alice@exemplo.com.br',
  customerPhone: null,
  shippingAddress: {
    cep: '01310-100',
    street: 'Avenida Paulista',
    number: '1000',
    complement: null,
    district: 'Bela Vista',
    city: 'São Paulo',
    uf: 'SP',
  },
  subtotalCents: 18_900,
  shippingCents: 2_350,
  totalCents: 21_250,
  shippingServiceId: '1',
  shippingServiceName: 'PAC',
  shippingQuoteSource: 'melhor_envio',
  shipBy: '2026-12-18',
  melhorEnvioShipmentId: null,
  trackingCode: null,
  refundStatus: 'none',
  paidAt: '2026-12-08T14:35:00.000Z',
  productionStartedAt: '2026-12-09T09:00:00.000Z',
  expiredAt: null,
  shippedAt: null,
  deliveredAt: null,
  canceledAt: null,
  returnedAt: null,
  createdAt: '2026-12-08T14:30:00.000Z',
  updatedAt: '2026-12-09T09:00:00.000Z',
  items: [
    {
      productId: '22222222-2222-4222-8222-222222222208',
      productName: 'Topper de bolo',
      unitPriceCents: 18_900,
      quantity: 1,
      customization: [{ key: 'nome', label: 'Nome', value: 'Alice' }],
    },
  ],
  events: [],
  requests: [
    {
      id: '33333333-3333-4333-8333-333333333333',
      kind: 'cancel',
      reason: 'Mudei a data da festa',
      status: 'rejected',
      restock: false,
      ownerNote: 'A peça já estava pronta.',
      createdAt: '2026-12-09T10:00:00.000Z',
      decidedAt: '2026-12-09T12:00:00.000Z',
    },
  ],
};

function errorResponse(status: number, code: string) {
  return new Response(JSON.stringify({ error: { code, message: 'Mensagem do servidor.' } }), { status });
}

function stubFetch(response: () => Response) {
  const fetchFunction = vi.fn<typeof fetch>(() => Promise.resolve(response()));
  vi.stubGlobal('fetch', fetchFunction);
  return fetchFunction;
}

function requestOf(fetchFunction: ReturnType<typeof stubFetch>) {
  const [url, init] = fetchFunction.mock.calls[0] ?? [];
  return { url: url instanceof URL ? url.href : url, init, headers: new Headers(init?.headers) };
}

const http = createHttpClient(API_BASE_URL);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('HTTP order tracking gateway', () => {
  it('decodes the public order into what the customer sees, with the front end status names', async () => {
    stubFetch(() => Response.json(ORDER_DTO));

    const result = await createHttpOrderTrackingGateway(http).fetchOrder(PUBLIC_ID, 'chave');

    expect(result).toEqual({
      ok: true,
      value: {
        publicId: PUBLIC_ID,
        number: 1042,
        status: 'inProduction',
        createdAt: '2026-12-08T14:30:00.000Z',
        subtotalCents: 18_900,
        shippingCents: 2_350,
        totalCents: 21_250,
        shipBy: '2026-12-18',
        trackingCode: null,
        shippingServiceName: 'PAC',
        shippingAddress: ORDER_DTO.shippingAddress,
        items: [
          {
            name: 'Topper de bolo',
            quantity: 1,
            unitPriceCents: 18_900,
            customization: [{ label: 'Nome', value: 'Alice' }],
          },
        ],
        requests: [
          {
            kind: 'cancel',
            status: 'rejected',
            ownerNote: 'A peça já estava pronta.',
            createdAt: '2026-12-09T10:00:00.000Z',
          },
        ],
      },
    });
  });

  it('sends the access key in a header, keeping it out of the API address', async () => {
    const fetchFunction = stubFetch(() => Response.json(ORDER_DTO));

    await createHttpOrderTrackingGateway(http).fetchOrder(PUBLIC_ID, 'chave secreta');

    const { url, headers, init } = requestOf(fetchFunction);
    expect(url).toBe(`${API_BASE_URL}/orders/${PUBLIC_ID}`);
    expect(headers.get('X-Order-Access-Key')).toBe('chave secreta');
    expect(init?.credentials).toBe('include');
  });

  it('relies on the session cookie alone when there is no key', async () => {
    const fetchFunction = stubFetch(() => Response.json(ORDER_DTO));

    await createHttpOrderTrackingGateway(http).fetchOrder(PUBLIC_ID, null);

    expect(requestOf(fetchFunction).headers.has('X-Order-Access-Key')).toBe(false);
  });

  it.each([
    [403, 'ORDER_ACCESS_DENIED'],
    [404, 'ORDER_NOT_FOUND'],
  ])('reports a %i answer only as "unavailable", without the server message', async (status, code) => {
    stubFetch(() => errorResponse(status, code));

    const result = await createHttpOrderTrackingGateway(http).fetchOrder(PUBLIC_ID, 'errada');

    expect(result).toEqual({ ok: false, error: 'unavailable' });
  });

  it('lets server failures reject, for the page to offer a retry', async () => {
    stubFetch(() => errorResponse(500, 'INTERNAL_ERROR'));

    await expect(createHttpOrderTrackingGateway(http).fetchOrder(PUBLIC_ID, 'chave')).rejects.toThrow();
  });

  it('posts the request kind and the trimmed reason', async () => {
    const fetchFunction = stubFetch(() => Response.json({}, { status: 201 }));

    await createHttpOrderTrackingGateway(http).submitRequest(PUBLIC_ID, 'chave', {
      kind: 'cancel',
      reason: '  Mudei a data da festa  ',
    });

    const { url, init, headers } = requestOf(fetchFunction);
    expect(url).toBe(`${API_BASE_URL}/orders/${PUBLIC_ID}/requests`);
    expect(init?.method).toBe('POST');
    expect(headers.get('X-Order-Access-Key')).toBe('chave');
    expect(init?.body).toBe(JSON.stringify({ kind: 'cancel', reason: 'Mudei a data da festa' }));
  });
});

describe('HTTP customer account gateway', () => {
  it('reports an expired or used access link', async () => {
    stubFetch(() => errorResponse(401, 'INVALID_MAGIC_LINK'));

    const result = await createHttpCustomerAccountGateway(http).openSession('token-usado');

    expect(result).toEqual({ ok: false, error: 'link_invalid' });
  });

  it('opens the session by posting the token, never in the address', async () => {
    const fetchFunction = stubFetch(() => Response.json({ email: 'alice@exemplo.com.br' }));

    const result = await createHttpCustomerAccountGateway(http).openSession('token-valido');

    const { url, init } = requestOf(fetchFunction);
    expect(result).toEqual({ ok: true, value: undefined });
    expect(url).toBe(`${API_BASE_URL}/customer/magic-links/consume`);
    expect(init?.body).toBe(JSON.stringify({ token: 'token-valido' }));
  });

  it('lists the orders of the session', async () => {
    stubFetch(() => Response.json({ orders: [ORDER_DTO] }));

    const result = await createHttpCustomerAccountGateway(http).listOrders();

    expect(result.ok && result.value.map((order) => order.number)).toEqual([1042]);
  });

  it('reports a missing or expired session', async () => {
    stubFetch(() => errorResponse(401, 'CUSTOMER_SESSION_REQUIRED'));

    const result = await createHttpCustomerAccountGateway(http).listOrders();

    expect(result).toEqual({ ok: false, error: 'signed_out' });
  });
});
