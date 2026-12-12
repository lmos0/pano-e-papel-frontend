const DEFAULT_DEV_API_BASE_URL = 'http://localhost:3000';

export interface ApiConfig {
  readonly baseUrl: string | null;
}

function normalizeBaseUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (trimmed === '' || !URL.canParse(trimmed)) return null;
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  return trimmed;
}

export function parseApiConfig(env: {
  readonly VITE_API_BASE_URL?: unknown;
  readonly DEV?: boolean;
}): ApiConfig {
  const configured = normalizeBaseUrl(env.VITE_API_BASE_URL);
  if (configured !== null) return Object.freeze({ baseUrl: configured });
  if (env.DEV === true) return Object.freeze({ baseUrl: DEFAULT_DEV_API_BASE_URL });
  return Object.freeze({ baseUrl: null });
}

export const apiConfig: ApiConfig = parseApiConfig({
  VITE_API_BASE_URL: import.meta.env['VITE_API_BASE_URL'],
  DEV: import.meta.env.DEV,
});
