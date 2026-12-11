import { logger } from '../infrastructure/logger';

function errorName(reason: unknown): string {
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
