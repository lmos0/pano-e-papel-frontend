import { BRAZILIAN_UFS } from '../../domain/brazilianUf';
import type { AddressLookup, AddressSuggestion } from '../../features/store/ports';
import { AppError } from '../../shared/errors';
import { logger } from '../logger';
import { anyText, decode, nonEmptyText, objectOf, oneOf, type Decoder } from '../storage/decoders';

const VIACEP_BASE_URL = 'https://viacep.com.br/ws/';
const LOOKUP_TIMEOUT_MS = 8_000;
const CEP_DIGITS_PATTERN = /^\d{8}$/;
const LOOKUP_FAILED_MESSAGE = 'Não foi possível buscar o endereço pelo CEP agora.';

const viaCepAddressDecoder: Decoder<AddressSuggestion> = objectOf((field) => ({
  street: field('logradouro', anyText),
  district: field('bairro', anyText),
  city: field('localidade', nonEmptyText),
  uf: field('uf', oneOf(BRAZILIAN_UFS)),
}));

/** ViaCEP answers 200 with { "erro": "true" } (or true) for a well-formed CEP that does not exist. */
function isNotFoundPayload(payload: unknown): boolean {
  return typeof payload === 'object' && payload !== null && 'erro' in payload;
}

function buildSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(LOOKUP_TIMEOUT_MS);
  return signal === undefined ? timeout : AbortSignal.any([signal, timeout]);
}

/**
 * ViaCEP is a public service outside the store's backend, so it has its own adapter: it answers with
 * `Access-Control-Allow-Origin: *`, which browsers refuse for requests that send cookies.
 */
export function createViaCepAddressLookup(fetchFunction: typeof fetch = fetch): AddressLookup {
  return {
    async findByCep(cepDigits, signal) {
      if (!CEP_DIGITS_PATTERN.test(cepDigits)) return null;

      const url = new URL(`${encodeURIComponent(cepDigits)}/json/`, VIACEP_BASE_URL);
      const response = await fetchFunction(url, {
        credentials: 'omit',
        headers: { Accept: 'application/json' },
        signal: buildSignal(signal),
      });
      if (!response.ok) {
        logger.warn('address_lookup_failed', { status: response.status });
        throw new AppError('api_error', LOOKUP_FAILED_MESSAGE);
      }

      const payload: unknown = await response.json().catch(() => null);
      if (isNotFoundPayload(payload)) return null;

      const decoded = decode(viaCepAddressDecoder, payload);
      if (!decoded.ok) {
        logger.warn('address_lookup_response_invalid', { invalidPath: decoded.error });
        throw new AppError('api_error', LOOKUP_FAILED_MESSAGE);
      }
      return decoded.value;
    },
  };
}
