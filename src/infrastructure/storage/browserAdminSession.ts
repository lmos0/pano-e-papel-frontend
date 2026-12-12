import { isEmailAddress } from '../../domain/email';
import type { AdminSession } from '../../features/admin/ports';
import type { SessionStarter } from '../../features/adminLogin/ports';
import type { KeyValueStore } from './browserStorage';

// Prototype only: there is no real authentication yet. The backend will replace this
// with an HttpOnly session cookie, and permissions will be enforced on the server.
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
    },
  };
}
