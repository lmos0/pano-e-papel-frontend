import { useTimedMessage, type TimedMessage } from './useTimedMessage';

const ADMIN_TOAST_DURATION_MS = 3400;

/** Plain-text toast used across the admin pages. */
export function useToast(): TimedMessage<string> {
  return useTimedMessage<string>(ADMIN_TOAST_DURATION_MS);
}
