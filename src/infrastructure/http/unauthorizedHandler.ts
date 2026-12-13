import { ApiError } from '../../shared/errors';
import type { HttpClient } from './httpClient';

const UNAUTHORIZED_STATUS = 401;

/**
 * Calls `onUnauthorized` the first time the API answers 401 (session missing, expired or revoked).
 * The panel fires several requests at once, so later 401s only reject like any other error.
 */
export function withUnauthorizedHandler(http: HttpClient, onUnauthorized: () => void): HttpClient {
  let hasNotified = false;

  async function guard<T>(request: Promise<T>): Promise<T> {
    try {
      return await request;
    } catch (error: unknown) {
      if (!hasNotified && error instanceof ApiError && error.status === UNAUTHORIZED_STATUS) {
        hasNotified = true;
        onUnauthorized();
      }
      throw error;
    }
  }

  return {
    requestJson: (path, decoder, options) => guard(http.requestJson(path, decoder, options)),
    requestVoid: (path, options) => guard(http.requestVoid(path, options)),
    requestText: (path, options) => guard(http.requestText(path, options)),
  };
}
