import { toAdminProduct } from '../../domain/adminProduct';
import type { Catalog } from '../../domain/catalog';
import { DEFAULT_ADMIN_SHIPPING_CONFIG } from '../../domain/shippingConfig';
import { DEFAULT_STORE_SETTINGS } from '../../domain/storeSettings';
import type { AdminData } from '../../features/admin/adminData';
import type { AdminRepository } from '../../features/admin/ports';
import { err, ok } from '../../shared/result';
import { logger } from '../logger';
import {
  SAMPLE_INSTAGRAM_POSTS,
  SAMPLE_MESSAGES,
  SAMPLE_ORDERS,
  SAMPLE_PRICE_ADJUSTMENTS,
} from '../seed/adminSamples';
import type { KeyValueStore } from './browserStorage';
import { decode } from './decoders';
import { adminDataDecoder } from './storedDataDecoders';

// Bumped whenever the shape changes, so older prototype data starts over from the samples.
const ADMIN_STORAGE_KEY = 'pp-admin-v4';

export function createSampleAdminData(catalog: Catalog): AdminData {
  return {
    categories: catalog.categories,
    products: catalog.products.map(toAdminProduct),
    priceAdjustments: SAMPLE_PRICE_ADJUSTMENTS,
    orders: SAMPLE_ORDERS,
    messages: SAMPLE_MESSAGES,
    instagramPosts: SAMPLE_INSTAGRAM_POSTS,
    shipping: DEFAULT_ADMIN_SHIPPING_CONFIG,
    settings: DEFAULT_STORE_SETTINGS,
  };
}

/** Prototype persistence: the panel's data lives in this browser until the backend exists. */
export function createLocalAdminRepository(store: KeyValueStore, catalog: Catalog): AdminRepository {
  return {
    load() {
      const stored = store.read(ADMIN_STORAGE_KEY);
      if (stored === null) return createSampleAdminData(catalog);
      const decoded = decode(adminDataDecoder, stored);
      if (decoded.ok) return decoded.value;
      logger.warn('stored_admin_data_discarded', { invalidPath: decoded.error });
      return createSampleAdminData(catalog);
    },
    save(data) {
      return store.write(ADMIN_STORAGE_KEY, data) ? ok(undefined) : err('storage_full');
    },
    reset() {
      store.remove(ADMIN_STORAGE_KEY);
      return createSampleAdminData(catalog);
    },
  };
}
