import { z } from 'zod';
import type { AdminSession } from '../../features/admin/ports';
import type { SessionStarter } from '../../features/adminLogin/ports';
import type { KeyValueStore } from './browserStorage';

// Prototype only: there is no real authentication yet. The backend will replace this
// with an HttpOnly session cookie, and permissions will be enforced on the server.
const SESSION_STORAGE_KEY = 'pp-admin-sessao';

const sessionEmailSchema = z.email();

export function createBrowserAdminSession(store: KeyValueStore): AdminSession & SessionStarter {
  return {
    signIn(email) {
      store.write(SESSION_STORAGE_KEY, email);
    },
    currentEmail() {
      const parsed = sessionEmailSchema.safeParse(store.read(SESSION_STORAGE_KEY));
      return parsed.success ? parsed.data : null;
    },
    signOut() {
      store.remove(SESSION_STORAGE_KEY);
    },
  };
}
