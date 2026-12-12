import { toOrderPublicId, type CustomerOrder } from '../domain/customerOrders';
import { toCents } from '../domain/money';
import type {
  ClipboardWriter,
  CustomerAccountGateway,
  CustomerServices,
  OrderTrackingGateway,
} from '../features/customer/ports';

export const ORDER_PUBLIC_ID = toOrderPublicId('5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b');
export const ORDER_KEY = 'chave-secreta-do-pedido';

export function sampleCustomerOrder(overrides: Partial<CustomerOrder> = {}): CustomerOrder {
  return {
    publicId: ORDER_PUBLIC_ID,
    number: 1042,
    status: 'paid',
    createdAt: '2026-12-08T14:30:00.000Z',
    subtotalCents: toCents(18_900),
    shippingCents: toCents(2_350),
    totalCents: toCents(21_250),
    shipBy: '2026-12-18',
    trackingCode: null,
    shippingServiceName: 'PAC',
    shippingAddress: {
      cep: '01310-100',
      street: 'Avenida Paulista',
      number: '1000',
      complement: 'apto 12',
      district: 'Bela Vista',
      city: 'São Paulo',
      uf: 'SP',
    },
    items: [
      {
        name: 'Topper de bolo',
        quantity: 1,
        unitPriceCents: toCents(18_900),
        customization: [{ label: 'Nome', value: 'Alice' }],
      },
    ],
    requests: [],
    ...overrides,
  };
}

function notUsedInThisTest(): Promise<never> {
  return Promise.reject(new Error('Not used in this test.'));
}

export function createFakeOrderTrackingGateway(
  overrides: Partial<OrderTrackingGateway> = {},
): OrderTrackingGateway {
  return { fetchOrder: notUsedInThisTest, submitRequest: notUsedInThisTest, ...overrides };
}

export function createFakeCustomerAccountGateway(
  overrides: Partial<CustomerAccountGateway> = {},
): CustomerAccountGateway {
  return {
    requestAccessLink: notUsedInThisTest,
    openSession: notUsedInThisTest,
    listOrders: notUsedInThisTest,
    signOut: notUsedInThisTest,
    ...overrides,
  };
}

/** Remembers what was copied. */
export class InMemoryClipboard implements ClipboardWriter {
  copiedTexts: string[] = [];

  writeText(text: string): Promise<void> {
    this.copiedTexts.push(text);
    return Promise.resolve();
  }
}

export function createCustomerServices(
  gateways: { readonly orders?: OrderTrackingGateway; readonly account?: CustomerAccountGateway },
  clipboard: ClipboardWriter = new InMemoryClipboard(),
): CustomerServices {
  return { ...gateways, clipboard };
}

/** A promise the test settles when it wants, to observe pending states. */
export function deferred<T>(): {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
  readonly reject: (reason: unknown) => void;
} {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}
