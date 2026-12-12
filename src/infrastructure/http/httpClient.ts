import { ApiError, AppError, isAbortError } from '../../shared/errors';
import { logger } from '../logger';
import { decode, nonEmptyText, objectOf, type Decoder } from '../storage/decoders';

const REQUEST_TIMEOUT_MS = 15_000;
const NETWORK_ERROR_MESSAGE =
  'Não foi possível conectar ao servidor da loja. Confira se a API está rodando e tente novamente.';
const GENERIC_API_ERROR_MESSAGE = 'Não foi possível concluir a operação agora. Tente novamente em instantes.';

interface RequestOptions {
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly body?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal | undefined;
}

interface ParsedErrorEnvelope {
  readonly error: {
    readonly code: string;
    readonly message: string;
  };
}

const errorEnvelopeDecoder: Decoder<ParsedErrorEnvelope> = objectOf((field) => ({
  error: field(
    'error',
    objectOf((inner) => ({
      code: inner('code', nonEmptyText),
      message: inner('message', nonEmptyText),
    })),
  ),
}));

export interface HttpClient {
  requestJson<T>(path: string, decoder: Decoder<T>, options?: RequestOptions): Promise<T>;
  requestVoid(path: string, options?: RequestOptions): Promise<void>;
  requestText(path: string, options?: RequestOptions): Promise<string>;
}

function buildSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  if (signal === undefined) return timeout;
  return AbortSignal.any([signal, timeout]);
}

function buildHeaders(options?: RequestOptions): Headers {
  const headers = new Headers(options?.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (options?.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
}

async function readApiError(response: Response): Promise<ApiError> {
  const payload: unknown = await response.json().catch(() => null);
  const parsed = decode(errorEnvelopeDecoder, payload);
  if (parsed.ok) {
    return new ApiError(response.status, parsed.value.error.code, parsed.value.error.message);
  }
  return new ApiError(response.status, `HTTP_${response.status}`, GENERIC_API_ERROR_MESSAGE);
}

async function executeFetch(url: string, options?: RequestOptions): Promise<Response> {
  const method = options?.method ?? 'GET';
  try {
    return await fetch(url, {
      method,
      credentials: 'include',
      headers: buildHeaders(options),
      ...(options?.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
      signal: buildSignal(options?.signal),
    });
  } catch (error: unknown) {
    if (isAbortError(error)) throw error;
    logger.warn('api_request_network_failed', { method });
    throw new AppError('network_failed', NETWORK_ERROR_MESSAGE, { cause: error });
  }
}

export function createHttpClient(baseUrl: string): HttpClient {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

  function urlFor(path: string): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${normalizedBaseUrl}${cleanPath}`;
  }

  return {
    async requestJson<T>(path: string, decoder: Decoder<T>, options?: RequestOptions): Promise<T> {
      const response = await executeFetch(urlFor(path), options);
      if (!response.ok) throw await readApiError(response);

      const raw: unknown = await response.json().catch(() => null);
      const decoded = decode(decoder, raw);
      if (!decoded.ok) {
        logger.error('api_response_invalid', { invalidPath: decoded.error, status: response.status });
        throw new ApiError(response.status, 'INVALID_RESPONSE', GENERIC_API_ERROR_MESSAGE);
      }
      return decoded.value;
    },

    async requestVoid(path: string, options?: RequestOptions): Promise<void> {
      const response = await executeFetch(urlFor(path), options);
      if (!response.ok) throw await readApiError(response);
    },

    async requestText(path: string, options?: RequestOptions): Promise<string> {
      const response = await executeFetch(urlFor(path), {
        ...options,
        headers: { Accept: 'text/csv, text/plain', ...options?.headers },
      });
      if (!response.ok) throw await readApiError(response);
      return response.text();
    },
  };
}
