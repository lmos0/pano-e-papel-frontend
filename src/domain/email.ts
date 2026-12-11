// Deliberately loose: it catches typos such as a missing "@" or domain. Whether the address
// really exists is only known when an e-mail reaches it.
const EMAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function isEmailAddress(value: string): boolean {
  return EMAIL_ADDRESS_PATTERN.test(value);
}
