import { toAdminProduct } from '../../domain/adminProduct';
import type { Catalog } from '../../domain/catalog';
import type { AdminData } from '../../features/admin/adminData';
import type { AdminRepository } from '../../features/admin/ports';
import { err, ok } from '../../shared/result';
import { logger } from '../logger';
import { SAMPLE_INSTAGRAM_POSTS, SAMPLE_MESSAGES, SAMPLE_ORDERS } from '../seed/adminSamples';
import type { KeyValueStore } from './browserStorage';
import { adminDataSchema } from './storedDataSchemas';

const ADMIN_STORAGE_KEY = 'pp-admin-v2';

export function createSampleAdminData(catalog: Catalog): AdminData {
  return {
    products: catalog.products.map(toAdminProduct),
    orders: SAMPLE_ORDERS,
    messages: SAMPLE_MESSAGES,
    instagramPosts: SAMPLE_INSTAGRAM_POSTS,
    instagramSyncedAt: null,
  };
}

/** Prototype persistence: the panel's data lives in this browser until the backend exists. */
export function createLocalAdminRepository(store: KeyValueStore, catalog: Catalog): AdminRepository {
  return {
    load() {
      const stored = store.read(ADMIN_STORAGE_KEY);
      if (stored === null) return createSampleAdminData(catalog);
      const parsed = adminDataSchema.safeParse(stored);
      if (parsed.success) return parsed.data;
      logger.warn('stored_admin_data_discarded', { issueCount: parsed.error.issues.length });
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
