import type { Cart } from '../domain/cart';
import type { AdminData } from '../features/admin/adminData';
import type { AdminRepository, AdminServices, ImageReader } from '../features/admin/ports';
import type { CartRepository, StoreServices } from '../features/store/ports';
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

export function createStoreServices(cartRepository = new InMemoryCartRepository()): StoreServices {
  return { catalog: CATALOG, cartRepository, clock: fixedClock };
}

export function createAdminServices(repository = new InMemoryAdminRepository()): AdminServices {
  return {
    categories: CATALOG.categories,
    repository,
    session: { currentEmail: () => 'atelie@exemplo.com.br', signOut: () => undefined },
    imageReader: unusedImageReader,
    idGenerator: { uniqueSuffix: () => 'abc123' },
    clock: fixedClock,
    storeUrl: '../index.html',
    loginUrl: 'index.html',
  };
}
