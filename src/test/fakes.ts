import type { Cart } from '../domain/cart';
import type { AdminData } from '../features/admin/adminData';
import type { AdminGateway, AdminRepository, AdminServices, ImageReader } from '../features/admin/ports';
import type {
  CartRepository,
  StoreCatalogSnapshot,
  StoreGateway,
  StoreServices,
} from '../features/store/ports';
import { CATALOG } from '../infrastructure/seed/catalogSeed';
import { createSampleAdminData } from '../infrastructure/storage/localAdminRepository';
import type { Clock } from '../shared/clock';
import { ok } from '../shared/result';

export const FIXED_NOW = new Date('2026-12-10T15:00:00');

export const fixedClock: Clock = { now: () => FIXED_NOW };

export class InMemoryCartRepository implements CartRepository {
  savedCart: Cart;

  constructor(initial: Cart = []) {
    this.savedCart = initial;
  }

  load(): Cart {
    return this.savedCart;
  }

  save(cart: Cart): void {
    this.savedCart = cart;
  }
}

export class InMemoryAdminRepository implements AdminRepository {
  savedData: AdminData;

  constructor(initial: AdminData = createSampleAdminData(CATALOG)) {
    this.savedData = initial;
  }

  load(): AdminData {
    return this.savedData;
  }

  save(data: AdminData) {
    this.savedData = data;
    return ok(undefined);
  }

  reset(): AdminData {
    this.savedData = createSampleAdminData(CATALOG);
    return this.savedData;
  }
}

const unusedImageReader: ImageReader = {
  read: () => Promise.reject(new Error('No images in this test.')),
};

export function createStoreServices(
  cartRepository = new InMemoryCartRepository(),
  gateway?: StoreGateway,
): StoreServices {
  return { catalog: CATALOG, cartRepository, ...(gateway !== undefined ? { gateway } : {}) };
}

function notUsedInThisTest(): Promise<never> {
  return Promise.reject(new Error('Not used in this test.'));
}

/** A backend whose catalog answer the test decides: pending, failed or a given snapshot. */
export function createFakeStoreGateway(
  catalogResponse: Promise<StoreCatalogSnapshot>,
  overrides: Partial<StoreGateway> = {},
): StoreGateway {
  return {
    fetchCatalog: () => catalogResponse,
    fetchInstagram: () => Promise.resolve([]),
    submitQuoteRequest: notUsedInThisTest,
    quoteShipping: notUsedInThisTest,
    createCheckout: notUsedInThisTest,
    ...overrides,
  };
}

/** Reads any picture as the same tiny JPEG, so upload flows can run without a canvas. */
export const fakeImageReader: ImageReader = {
  read: () => Promise.resolve('data:image/jpeg;base64,/9j/4AAQ'),
};

export function createAdminServices(
  repository = new InMemoryAdminRepository(),
  imageReader: ImageReader = unusedImageReader,
): AdminServices {
  return {
    repository,
    session: { currentEmail: () => 'atelie@exemplo.com.br', signOut: () => Promise.resolve() },
    imageReader,
    idGenerator: { uniqueSuffix: () => 'abc123' },
    clock: fixedClock,
    storeUrl: '../index.html',
    goToLogin: () => undefined,
  };
}

/** The panel's backend, with only the calls a test needs; any other call fails the test. */
export function createFakeAdminGateway(overrides: Partial<AdminGateway>): AdminGateway {
  return {
    fetchSessionEmail: notUsedInThisTest,
    loadAll: notUsedInThisTest,
    createCategory: notUsedInThisTest,
    renameCategory: notUsedInThisTest,
    reorderCategories: notUsedInThisTest,
    deleteCategory: notUsedInThisTest,
    createProduct: notUsedInThisTest,
    updateProduct: notUsedInThisTest,
    patchProduct: notUsedInThisTest,
    deleteProduct: notUsedInThisTest,
    applyPriceAdjustment: notUsedInThisTest,
    startProduction: notUsedInThisTest,
    createShipment: notUsedInThisTest,
    markShipped: notUsedInThisTest,
    markDelivered: notUsedInThisTest,
    decideOrderRequest: notUsedInThisTest,
    completeRefund: notUsedInThisTest,
    exportOrdersCsv: notUsedInThisTest,
    openMessage: notUsedInThisTest,
    updateMessage: notUsedInThisTest,
    createInstagramPost: notUsedInThisTest,
    updateInstagramSelection: notUsedInThisTest,
    deleteInstagramPost: notUsedInThisTest,
    patchShippingSettings: notUsedInThisTest,
    syncFallbackTable: notUsedInThisTest,
    createShippingMethod: notUsedInThisTest,
    updateShippingMethod: notUsedInThisTest,
    toggleShippingMethod: notUsedInThisTest,
    deleteShippingMethod: notUsedInThisTest,
    saveSettings: notUsedInThisTest,
    ...overrides,
  };
}
