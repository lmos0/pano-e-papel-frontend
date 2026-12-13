import { ADMIN_AUTH_MODES, type AdminAuthMode } from '../../domain/adminAuth';
import type { AdminAccountGateway, AdminSession, PasswordChangeRejection } from '../../features/admin/ports';
import type { AdminLoginGateway } from '../../features/adminLogin/ports';
import { ApiError } from '../../shared/errors';
import { err, ok } from '../../shared/result';
import { objectOf, oneOf, type Decoder } from '../storage/decoders';
import type { HttpClient } from './httpClient';

const BAD_REQUEST_STATUS = 400;
const NOT_FOUND_STATUS = 404;

/** The backend's codes for a password change the person can fix; any other failure is unexpected. */
const PASSWORD_CHANGE_REJECTIONS: Readonly<Record<string, PasswordChangeRejection['reason']>> = {
  INVALID_CURRENT_PASSWORD: 'wrongCurrentPassword',
  INVALID_ADMIN_PASSWORD: 'invalidNewPassword',
  ADMIN_PASSWORD_UNCHANGED: 'invalidNewPassword',
};

function passwordChangeRejection(error: unknown): PasswordChangeRejection | null {
  if (!(error instanceof ApiError) || error.status !== BAD_REQUEST_STATUS) return null;
  const reason = PASSWORD_CHANGE_REJECTIONS[error.apiCode];
  return reason === undefined ? null : { reason, message: error.message };
}

const adminAuthModeDecoder: Decoder<AdminAuthMode> = objectOf((field) =>
  field('mode', oneOf(ADMIN_AUTH_MODES)),
);

function fetchAuthMode(http: HttpClient, signal: AbortSignal): Promise<AdminAuthMode> {
  return http.requestJson('/auth/admin/mode', adminAuthModeDecoder, { signal });
}

/** The login page's side of the backend's admin auth (ADR-006). */
export function createHttpAdminLoginGateway(http: HttpClient): AdminLoginGateway {
  return {
    fetchMode: (signal) => fetchAuthMode(http, signal),
    signIn(credentials) {
      return http.requestVoid('/auth/admin/login', {
        method: 'POST',
        body: { email: credentials.email, password: credentials.password },
      });
    },
  };
}

/** The panel's session with an API: the cookie is HttpOnly, so the e-mail comes from /admin/me. */
export function createHttpAdminSession(http: HttpClient): AdminSession {
  return {
    currentEmail: () => null,
    async signOut() {
      try {
        await http.requestVoid('/auth/admin/logout', { method: 'POST' });
      } catch (error: unknown) {
        // 404 means Cloudflare Access mode: there is no password session to revoke.
        if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) return;
        throw error;
      }
    },
  };
}

/** The signed-in account's side: knowing the login mode and changing the password. */
export function createHttpAdminAccountGateway(http: HttpClient): AdminAccountGateway {
  return {
    fetchAuthMode: (signal) => fetchAuthMode(http, signal),
    async changePassword(change) {
      try {
        // The response also carries the renewed session cookie, which the browser keeps by itself.
        await http.requestVoid('/admin/password', {
          method: 'PUT',
          body: { currentPassword: change.currentPassword, newPassword: change.newPassword },
        });
        return ok(undefined);
      } catch (error: unknown) {
        const rejection = passwordChangeRejection(error);
        if (rejection === null) throw error;
        return err(rejection);
      }
    },
  };
}
