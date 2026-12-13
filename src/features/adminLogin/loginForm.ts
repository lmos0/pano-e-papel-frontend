import { ADMIN_PASSWORD_MAX_LENGTH } from '../../domain/adminAuth';
import { isEmailAddress } from '../../domain/email';
import { err, ok, type Result } from '../../shared/result';
import type { AdminCredentials } from './ports';

/** Cloudflare Access e-mails a one-time code of six digits. */
export const LOGIN_CODE_LENGTH = 6;
const LOGIN_CODE_PATTERN = new RegExp(`^\\d{${LOGIN_CODE_LENGTH}}$`);

export function normalizeLoginEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  return isEmailAddress(email) ? email : null;
}

/** Keeps only digits, so a code pasted as "123 456" still works. */
export function normalizeLoginCode(input: string): string | null {
  const code = input.replace(/\D/g, '');
  return LOGIN_CODE_PATTERN.test(code) ? code : null;
}

export type CredentialsProblem = 'email' | 'password';

/** The password is sent as typed: spaces are part of it. */
export function parseCredentials(
  email: string,
  password: string,
): Result<AdminCredentials, CredentialsProblem> {
  const normalizedEmail = normalizeLoginEmail(email);
  if (normalizedEmail === null) return err('email');
  if (password.length === 0 || password.length > ADMIN_PASSWORD_MAX_LENGTH) {
    return err('password');
  }
  return ok({ email: normalizedEmail, password });
}
