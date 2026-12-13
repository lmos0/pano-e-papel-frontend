import { vi } from 'vitest';
import {
  createHttpAdminAccountGateway,
  createHttpAdminLoginGateway,
  createHttpAdminSession,
} from './httpAdminAuth';
import { createHttpClient } from './httpClient';

const API_BASE_URL = 'https://api.exemplo.com.br';

function errorResponse(status: number, code: string) {
  return new Response(JSON.stringify({ error: { code, message: 'Mensagem do servidor.' } }), { status });
}

function stubFetch(response: () => Response) {
  const fetchFunction = vi.fn<typeof fetch>(() => Promise.resolve(response()));
  vi.stubGlobal('fetch', fetchFunction);
  return fetchFunction;
}

function requestOf(fetchFunction: ReturnType<typeof stubFetch>) {
  const [url, init] = fetchFunction.mock.calls[0] ?? [];
  return { url: url instanceof URL ? url.href : url, init };
}

const http = createHttpClient(API_BASE_URL);
const signal = new AbortController().signal;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('HTTP admin login gateway', () => {
  it('reads the login mode the backend is configured with', async () => {
    const fetchFunction = stubFetch(() => Response.json({ mode: 'password' }));

    await expect(createHttpAdminLoginGateway(http).fetchMode(signal)).resolves.toBe('password');
    expect(requestOf(fetchFunction).url).toBe(`${API_BASE_URL}/auth/admin/mode`);
  });

  it('rejects a login mode it does not know', async () => {
    stubFetch(() => Response.json({ mode: 'magic_link' }));

    await expect(createHttpAdminLoginGateway(http).fetchMode(signal)).rejects.toMatchObject({
      apiCode: 'INVALID_RESPONSE',
    });
  });

  it('posts the credentials with the cookie credentials so the session cookie is kept', async () => {
    const fetchFunction = stubFetch(() =>
      Response.json({ email: 'atelie@exemplo.com.br', expiresAt: '2026-12-13T00:00:00.000Z' }),
    );

    await createHttpAdminLoginGateway(http).signIn({ email: 'atelie@exemplo.com.br', password: 'segredo' });

    const { url, init } = requestOf(fetchFunction);
    expect(url).toBe(`${API_BASE_URL}/auth/admin/login`);
    expect(init?.method).toBe('POST');
    expect(init?.credentials).toBe('include');
    expect(init?.body).toBe(JSON.stringify({ email: 'atelie@exemplo.com.br', password: 'segredo' }));
  });

  it('rejects with the server message when the credentials are wrong', async () => {
    stubFetch(() => errorResponse(401, 'INVALID_ADMIN_CREDENTIALS'));

    await expect(
      createHttpAdminLoginGateway(http).signIn({ email: 'atelie@exemplo.com.br', password: 'errada' }),
    ).rejects.toMatchObject({
      status: 401,
      apiCode: 'INVALID_ADMIN_CREDENTIALS',
      message: 'Mensagem do servidor.',
    });
  });
});

describe('HTTP admin session', () => {
  it('revokes the session on the server when signing out', async () => {
    const fetchFunction = stubFetch(() => Response.json({ ok: true }));

    await createHttpAdminSession(http).signOut();

    const { url, init } = requestOf(fetchFunction);
    expect(url).toBe(`${API_BASE_URL}/auth/admin/logout`);
    expect(init?.method).toBe('POST');
  });

  it('signs out without error when the backend uses Cloudflare Access', async () => {
    stubFetch(() => errorResponse(404, 'ADMIN_PASSWORD_LOGIN_DISABLED'));

    await expect(createHttpAdminSession(http).signOut()).resolves.toBeUndefined();
  });

  it('reports a failed sign-out, so the panel does not pretend the session ended', async () => {
    stubFetch(() => errorResponse(500, 'INTERNAL_ERROR'));

    await expect(createHttpAdminSession(http).signOut()).rejects.toMatchObject({ status: 500 });
  });
});

describe('HTTP admin account gateway', () => {
  const passwordChange = { currentPassword: 'senha-antiga', newPassword: 'senha-nova-123' };

  it('sends the current and the new password to the backend', async () => {
    const fetchFunction = stubFetch(() =>
      Response.json({ email: 'atelie@exemplo.com.br', expiresAt: '2026-12-13T12:00:00.000Z' }),
    );

    const result = await createHttpAdminAccountGateway(http).changePassword(passwordChange);

    expect(result).toEqual({ ok: true, value: undefined });
    const { url, init } = requestOf(fetchFunction);
    expect(url).toBe(`${API_BASE_URL}/admin/password`);
    expect(init?.method).toBe('PUT');
    expect(init?.credentials).toBe('include');
    expect(init?.body).toBe(JSON.stringify(passwordChange));
  });

  it.each([
    ['INVALID_CURRENT_PASSWORD', 'wrongCurrentPassword'],
    ['INVALID_ADMIN_PASSWORD', 'invalidNewPassword'],
    ['ADMIN_PASSWORD_UNCHANGED', 'invalidNewPassword'],
  ])('returns a refusal the person can fix for %s', async (code, reason) => {
    stubFetch(() => errorResponse(400, code));

    const result = await createHttpAdminAccountGateway(http).changePassword(passwordChange);

    expect(result).toEqual({ ok: false, error: { reason, message: 'Mensagem do servidor.' } });
  });

  it('rejects other failures, such as too many attempts', async () => {
    stubFetch(() => errorResponse(429, 'RATE_LIMIT_EXCEEDED'));

    await expect(createHttpAdminAccountGateway(http).changePassword(passwordChange)).rejects.toMatchObject({
      status: 429,
    });
  });
});
