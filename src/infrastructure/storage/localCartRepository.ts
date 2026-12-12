import type { CartRepository } from '../../features/store/ports';
import { logger } from '../logger';
import type { KeyValueStore } from './browserStorage';
import { decode } from './decoders';
import { cartDecoder } from './storedDataDecoders';

const CART_STORAGE_KEY = 'pp-sacola-v2';

export function createLocalCartRepository(store: KeyValueStore): CartRepository {
  return {
    load() {
      const stored = store.read(CART_STORAGE_KEY);
      if (stored === null) return [];
      const decoded = decode(cartDecoder, stored);
      if (decoded.ok) return decoded.value;
      logger.warn('stored_cart_discarded', { invalidPath: decoded.error });
      return [];
    },
    save(cart) {
      // A cart that cannot be saved (private mode) still works for this visit.
      store.write(CART_STORAGE_KEY, cart);
    },
  };
}
