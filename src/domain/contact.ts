import { isEmailAddress } from './email';

const BRAZIL_COUNTRY_CODE = '55';
/** DDD + 8 or 9 digits. */
const LOCAL_PHONE_LENGTHS = [10, 11];
const INTERNATIONAL_PHONE_LENGTHS = [12, 13];

/** Only the digits of a Brazilian phone, with the country code: "(31) 99876-1234" → "5531998761234". */
export function whatsAppNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (LOCAL_PHONE_LENGTHS.includes(digits.length)) return `${BRAZIL_COUNTRY_CODE}${digits}`;
  if (INTERNATIONAL_PHONE_LENGTHS.includes(digits.length) && digits.startsWith(BRAZIL_COUNTRY_CODE)) {
    return digits;
  }
  return null;
}

/** Link that opens the chat in WhatsApp, or null when the text is not a phone number. */
export function whatsAppLink(phone: string): string | null {
  const number = whatsAppNumber(phone);
  if (number === null) return null;
  return new URL(`/${number}`, 'https://wa.me').toString();
}

/** Opens the studio's e-mail app; only built for a valid address, so nothing else ends up in the link. */
export function mailtoLink(email: string, subject: string): string | null {
  const address = email.trim();
  if (!isEmailAddress(address)) return null;
  const query = new URLSearchParams({ subject }).toString().replaceAll('+', '%20');
  return `mailto:${address}?${query}`;
}
