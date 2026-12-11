import { isEmailAddress } from '../../domain/email';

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
