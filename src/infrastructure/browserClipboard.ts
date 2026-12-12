import type { ClipboardWriter } from '../features/customer/ports';
import { AppError } from '../shared/errors';

/** The browser's clipboard; it rejects when the page is not allowed to write (insecure origin, denied permission). */
export const browserClipboard: ClipboardWriter = {
  async writeText(text) {
    if (typeof navigator === 'undefined' || !('clipboard' in navigator)) {
      throw new AppError('unexpected_state', 'Clipboard unavailable.');
    }
    await navigator.clipboard.writeText(text);
  },
};
