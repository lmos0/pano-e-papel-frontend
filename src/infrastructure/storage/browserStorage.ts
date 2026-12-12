import { logger } from '../logger';

export interface KeyValueStore {
  read(key: string): unknown;
  /** Returns false when the browser refuses to store (private mode, quota exceeded). */
  write(key: string, value: unknown): boolean;
  remove(key: string): void;
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : 'unknown';
}

export function createKeyValueStore(storage: () => Storage): KeyValueStore {
  return {
    read(key) {
      try {
        const raw = storage().getItem(key);
        return raw === null ? null : (JSON.parse(raw) as unknown);
      } catch (error: unknown) {
        logger.warn('storage_read_failed', { key, errorName: errorName(error) });
        return null;
      }
    },
    write(key, value) {
      try {
        storage().setItem(key, JSON.stringify(value));
        return true;
      } catch (error: unknown) {
        logger.warn('storage_write_failed', { key, errorName: errorName(error) });
        return false;
      }
    },
    remove(key) {
      try {
        storage().removeItem(key);
      } catch (error: unknown) {
        logger.warn('storage_remove_failed', { key, errorName: errorName(error) });
      }
    },
  };
}

export const localKeyValueStore = createKeyValueStore(() => window.localStorage);
export const sessionKeyValueStore = createKeyValueStore(() => window.sessionStorage);
