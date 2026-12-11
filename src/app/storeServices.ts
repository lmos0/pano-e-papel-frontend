import type { StoreServices } from '../features/store/ports';
import { CATALOG } from '../infrastructure/seed/catalogSeed';
import { localKeyValueStore } from '../infrastructure/storage/browserStorage';
import { createLocalCartRepository } from '../infrastructure/storage/localCartRepository';
import { systemClock } from '../infrastructure/systemServices';

export const storeServices = {
  catalog: CATALOG,
  cartRepository: createLocalCartRepository(localKeyValueStore),
  clock: systemClock,
} satisfies StoreServices;
