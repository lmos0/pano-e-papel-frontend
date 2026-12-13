import { err, ok, type Result } from '../shared/result';

/** How the backend authenticates the panel, chosen by its ADMIN_AUTH_MODE (ADR-006 of the backend). */
export const ADMIN_AUTH_MODES = ['cloudflare_access', 'password'] as const;
export type AdminAuthMode = (typeof ADMIN_AUTH_MODES)[number];

export const ADMIN_PASSWORD_MIN_LENGTH = 8;
/** The backend refuses longer passwords, so the hashing cost stays predictable. */
export const ADMIN_PASSWORD_MAX_LENGTH = 128;

export interface PasswordChange {
  readonly currentPassword: string;
  readonly newPassword: string;
}

export interface PasswordChangeInput extends PasswordChange {
  readonly confirmation: string;
}

export type PasswordChangeProblem =
  'currentMissing' | 'newTooShort' | 'newTooLong' | 'newBlank' | 'newUnchanged' | 'confirmationMismatch';

/** Same rules as the backend, so most mistakes are caught before a request. Passwords are never trimmed. */
export function parsePasswordChange(
  input: PasswordChangeInput,
): Result<PasswordChange, PasswordChangeProblem> {
  const { currentPassword, newPassword, confirmation } = input;
  if (currentPassword.length === 0) return err('currentMissing');
  if (newPassword.length < ADMIN_PASSWORD_MIN_LENGTH) return err('newTooShort');
  if (newPassword.length > ADMIN_PASSWORD_MAX_LENGTH) return err('newTooLong');
  if (newPassword.trim().length === 0) return err('newBlank');
  if (newPassword === currentPassword) return err('newUnchanged');
  if (confirmation !== newPassword) return err('confirmationMismatch');
  return ok({ currentPassword, newPassword });
}
