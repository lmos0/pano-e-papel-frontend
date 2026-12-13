import { isEmailAddress } from '../../domain/email';
import type { AdminSession } from '../../features/admin/ports';
import type { SessionStarter } from '../../features/adminLogin/ports';
import type { KeyValueStore } from './browserStorage';

// Demo mode only (no API): there is no real authentication. With the API, the session is the
// backend's HttpOnly cookie (httpAdminAuth.ts) and permissions are enforced on the server.
const SESSION_STORAGE_KEY = 'pp-admin-sessao';

export function createBrowserAdminSession(store: KeyValueStore): AdminSession & SessionStarter {
  return {
    signIn(email) {
      store.write(SESSION_STORAGE_KEY, email);
    },
    currentEmail() {
      const stored = store.read(SESSION_STORAGE_KEY);
      return typeof stored === 'string' && isEmailAddress(stored) ? stored : null;
    },
    signOut() {
      store.remove(SESSION_STORAGE_KEY);
      return Promise.resolve();
    },
  };
}
