import { pluralize } from '../shared/text';

const MS_PER_DAY = 86_400_000;
const NOON_HOUR = 12;
const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 18;
const DATE_ONLY_LENGTH = 10;

const TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' });
const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const MONTH_FORMATTER = new Intl.DateTimeFormat('pt-BR', { month: 'long' });

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(earlier: Date, later: Date): number {
  return Math.round((startOfDay(later).getTime() - startOfDay(earlier).getTime()) / MS_PER_DAY);
}

/** "2026-12-20" is read at local noon so it never shifts to the previous day. */
function parseCalendarDate(isoDate: string): Date {
  if (isoDate.length === DATE_ONLY_LENGTH) {
    const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
    return new Date(year, month - 1, day, NOON_HOUR);
  }
  return new Date(isoDate);
}

function withoutDots(text: string): string {
  return text.replace('.', '');
}

/** "hoje, 14:32", "ontem, 09:15" or "05 dez". */
export function formatRelativeDateTime(isoDateTime: string, now: Date): string {
  const date = new Date(isoDateTime);
  const elapsedDays = daysBetween(date, now);
  const time = TIME_FORMATTER.format(date);
  if (elapsedDays === 0) return `hoje, ${time}`;
  if (elapsedDays === 1) return `ontem, ${time}`;
  return withoutDots(SHORT_DATE_FORMATTER.format(date));
}

/** Compact version for lists: "14:32", "ontem" or "05 dez". */
export function formatRelativeDateCompact(isoDateTime: string, now: Date): string {
  const date = new Date(isoDateTime);
  const elapsedDays = daysBetween(date, now);
  if (elapsedDays === 0) return TIME_FORMATTER.format(date);
  if (elapsedDays === 1) return 'ontem';
  return withoutDots(SHORT_DATE_FORMATTER.format(date));
}

export function formatLongDate(isoDate: string | null): string {
  if (isoDate === null) return '—';
  return withoutDots(LONG_DATE_FORMATTER.format(parseCalendarDate(isoDate)));
}

/** "em 12 dias", "é hoje!" or "já passou". */
export function formatDaysUntil(isoDate: string, now: Date): string {
  const remainingDays = daysBetween(now, parseCalendarDate(isoDate));
  if (remainingDays < 0) return 'já passou';
  if (remainingDays === 0) return 'é hoje!';
  return `em ${pluralize(remainingDays, 'dia', 'dias')}`;
}

export function greetingFor(now: Date): string {
  const hour = now.getHours();
  if (hour < AFTERNOON_START_HOUR) return 'bom dia';
  if (hour < EVENING_START_HOUR) return 'boa tarde';
  return 'boa noite';
}

export function formatWeekdayDate(date: Date): string {
  return WEEKDAY_FORMATTER.format(date);
}

export function formatMonthName(date: Date): string {
  return MONTH_FORMATTER.format(date);
}

export function isSameMonth(first: Date, second: Date): boolean {
  return first.getMonth() === second.getMonth() && first.getFullYear() === second.getFullYear();
}

export function compareMostRecentFirst(
  first: { readonly date: string },
  second: { readonly date: string },
): number {
  return new Date(second.date).getTime() - new Date(first.date).getTime();
}
