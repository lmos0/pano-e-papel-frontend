import type { CartRepository } from '../../features/store/ports';
import { logger } from '../logger';
import type { KeyValueStore } from './browserStorage';
import { cartSchema } from './storedDataSchemas';

const CART_STORAGE_KEY = 'pp-sacola-v2';

export function createLocalCartRepository(store: KeyValueStore): CartRepository {
  return {
    load() {
      const stored = store.read(CART_STORAGE_KEY);
      if (stored === null) return [];
      const parsed = cartSchema.safeParse(stored);
      if (parsed.success) return parsed.data;
      logger.warn('stored_cart_discarded', { issueCount: parsed.error.issues.length });
      return [];
    },
    save(cart) {
      // A cart that cannot be saved (private mode) still works for this visit.
      store.write(CART_STORAGE_KEY, cart);
    },
  };
}
