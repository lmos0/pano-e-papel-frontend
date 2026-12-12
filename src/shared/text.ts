const COMBINING_MARKS_PATTERN = /[̀-ͯ]/g;

/** Lowercase without accents, so "Decoração" matches "decoracao" in searches. */
export function normalizeForSearch(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(COMBINING_MARKS_PATTERN, '');
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 2).trim()}…`;
}
