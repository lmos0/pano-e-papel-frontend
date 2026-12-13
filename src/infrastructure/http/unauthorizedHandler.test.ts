import { vi } from 'vitest';
import { ApiError } from '../../shared/errors';
import type { HttpClient } from './httpClient';
import { withUnauthorizedHandler } from './unauthorizedHandler';

function failingClient(error: Error): HttpClient {
  return {
    requestJson: () => Promise.reject(error),
    requestVoid: () => Promise.reject(error),
    requestText: () => Promise.reject(error),
  };
}

const sessionExpired = new ApiError(401, 'ADMIN_SESSION_EXPIRED', 'Sua sessão administrativa expirou.');

describe('unauthorized handler', () => {
  it('reports a 401 once, even when several requests fail together, and still rejects each one', async () => {
    const onUnauthorized = vi.fn();
    const http = withUnauthorizedHandler(failingClient(sessionExpired), onUnauthorized);

    const results = await Promise.allSettled([
      http.requestJson('/admin/orders', (input) => input),
      http.requestVoid('/admin/categories/1', { method: 'DELETE' }),
      http.requestText('/admin/orders/export.csv'),
    ]);

    expect(results.map((result) => result.status)).toEqual(['rejected', 'rejected', 'rejected']);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('leaves other errors to the caller', async () => {
    const onUnauthorized = vi.fn();
    const conflict = new ApiError(409, 'CONFLICT', 'Conflito.');
    const http = withUnauthorizedHandler(failingClient(conflict), onUnauthorized);

    await expect(http.requestVoid('/admin/categories/1')).rejects.toBe(conflict);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('passes successful responses through untouched', async () => {
    const onUnauthorized = vi.fn();
    const inner: HttpClient = {
      requestJson: () => Promise.reject(new Error('not used')),
      requestVoid: () => Promise.resolve(),
      requestText: () => Promise.resolve('id;status'),
    };
    const http = withUnauthorizedHandler(inner, onUnauthorized);

    await expect(http.requestText('/admin/orders/export.csv')).resolves.toBe('id;status');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
