import { logger } from '../infrastructure/logger';

export function errorName(reason: unknown): string {
  return reason instanceof Error ? reason.name : typeof reason;
}

/** Last-resort reporting for failures outside React's render tree. */
export function installGlobalErrorReporting(): void {
  window.addEventListener('error', (event) => {
    logger.error('unhandled_error', { errorName: errorName(event.error) });
  });
  window.addEventListener('unhandledrejection', (event) => {
    logger.error('unhandled_rejection', { errorName: errorName(event.reason) });
  });
}

/** React recovered on its own (for example, a hydration mismatch it re-rendered on the client). */
export function reportRecoverableError(error: unknown): void {
  logger.warn('render_recovered', { errorName: errorName(error) });
}
