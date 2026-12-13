import { BRAZILIAN_UFS } from '../../domain/brazilianUf';
import { toCents } from '../../domain/money';
import {
  FALLBACK_REGION_KEYS,
  MAX_CARRIER_DAYS,
  MAX_CEP_RANGES_PER_METHOD,
  MAX_FALLBACK_WEIGHT_STEP_GRAMS,
  MAX_SHIPPING_CENTS,
  MIN_FALLBACK_CARRIER_DAYS,
  MIN_FALLBACK_WEIGHT_STEP_GRAMS,
  type AdminShippingConfig,
  type CepRange,
  type CustomShippingMethod,
  type CustomShippingMethodDraft,
  type FallbackRegionRule,
  type FallbackTableConfig,
  type PickupAddress,
  type PickupConfig,
  type ShippingSettingsPatch,
  type SyncFallbackShippingRequest,
  type SyncFallbackShippingResult,
} from '../../domain/shippingConfig';
import {
  anyText,
  convertedWith,
  integerBetween,
  listOf,
  nonEmptyText,
  nullable,
  objectOf,
  oneOf,
  trueOrFalse,
  type Decoder,
} from '../storage/decoders';

const MAX_POSITION = 10_000;

const fallbackRegionRuleDecoder: Decoder<FallbackRegionRule> = objectOf((field) => ({
  region: field('region', oneOf(FALLBACK_REGION_KEYS)),
  label: field('label', nonEmptyText),
  cepPrefixes: field('cepPrefixes', listOf(nonEmptyText)),
  pacBaseCents: field('pacBaseCents', convertedWith(integerBetween(0, MAX_SHIPPING_CENTS), toCents)),
  pacDays: field('pacDays', integerBetween(MIN_FALLBACK_CARRIER_DAYS, MAX_CARRIER_DAYS)),
  sedexBaseCents: field('sedexBaseCents', convertedWith(integerBetween(0, MAX_SHIPPING_CENTS), toCents)),
  sedexDays: field('sedexDays', integerBetween(MIN_FALLBACK_CARRIER_DAYS, MAX_CARRIER_DAYS)),
}));

const fallbackTableDecoder: Decoder<FallbackTableConfig> = objectOf((field) => ({
  weightStepGrams: field(
    'weightStepGrams',
    integerBetween(MIN_FALLBACK_WEIGHT_STEP_GRAMS, MAX_FALLBACK_WEIGHT_STEP_GRAMS),
  ),
  extraWeightStepCents: field(
    'extraWeightStepCents',
    convertedWith(integerBetween(0, MAX_SHIPPING_CENTS), toCents),
  ),
  regions: field('regions', listOf(fallbackRegionRuleDecoder, FALLBACK_REGION_KEYS.length)),
}));

const pickupAddressDecoder: Decoder<PickupAddress> = objectOf((field) => ({
  cep: field('cep', nonEmptyText),
  street: field('street', nonEmptyText),
  number: field('number', nonEmptyText),
  complement: field('complement', nullable(anyText)),
  district: field('district', nonEmptyText),
  city: field('city', nonEmptyText),
  uf: field('uf', oneOf(BRAZILIAN_UFS)),
}));

const pickupConfigDecoder: Decoder<PickupConfig> = objectOf((field) => ({
  enabled: field('enabled', trueOrFalse),
  name: field('name', nonEmptyText),
  priceCents: field('priceCents', convertedWith(integerBetween(0, MAX_SHIPPING_CENTS), toCents)),
  carrierDays: field('carrierDays', integerBetween(0, MAX_CARRIER_DAYS)),
  instructions: field('instructions', nullable(anyText)),
  address: field('address', nullable(pickupAddressDecoder)),
}));

const cepRangeDecoder: Decoder<CepRange> = objectOf((field) => ({
  start: field('start', nonEmptyText),
  end: field('end', nonEmptyText),
}));

export const adminCustomShippingMethodDecoder: Decoder<CustomShippingMethod> = objectOf((field) => ({
  id: field('id', nonEmptyText),
  name: field('name', nonEmptyText),
  description: field('description', nullable(anyText)),
  priceCents: field('priceCents', convertedWith(integerBetween(0, MAX_SHIPPING_CENTS), toCents)),
  carrierDays: field('carrierDays', integerBetween(0, MAX_CARRIER_DAYS)),
  cepRanges: field('cepRanges', listOf(cepRangeDecoder, MAX_CEP_RANGES_PER_METHOD)),
  enabled: field('enabled', trueOrFalse),
  position: field('position', integerBetween(0, MAX_POSITION)),
  createdAt: field('createdAt', nonEmptyText),
  updatedAt: field('updatedAt', nonEmptyText),
}));

export const adminShippingConfigDecoder: Decoder<AdminShippingConfig> = objectOf((field) => ({
  melhorEnvioEnabled: field('melhorEnvioEnabled', trueOrFalse),
  melhorEnvioConfigured: field('melhorEnvioConfigured', trueOrFalse),
  fallbackTable: field('fallbackTable', fallbackTableDecoder),
  pickup: field('pickup', pickupConfigDecoder),
  customMethods: field('customMethods', listOf(adminCustomShippingMethodDecoder)),
  updatedAt: field('updatedAt', nonEmptyText),
}));

export const adminSyncFallbackResponseDecoder: Decoder<SyncFallbackShippingResult> = objectOf((field) => ({
  applied: field('applied', trueOrFalse),
  originCep: field('originCep', nonEmptyText),
  fallbackTable: field('fallbackTable', fallbackTableDecoder),
  config: field('config', adminShippingConfigDecoder),
}));

function buildFallbackTablePayload(table: FallbackTableConfig): Record<string, unknown> {
  return {
    weightStepGrams: table.weightStepGrams,
    extraWeightStepCents: table.extraWeightStepCents,
    regions: table.regions.map((rule) => ({
      region: rule.region,
      pacBaseCents: rule.pacBaseCents,
      pacDays: rule.pacDays,
      sedexBaseCents: rule.sedexBaseCents,
      sedexDays: rule.sedexDays,
    })),
  };
}

function buildPickupPayload(pickup: PickupConfig): Record<string, unknown> {
  return {
    enabled: pickup.enabled,
    name: pickup.name,
    priceCents: pickup.priceCents,
    carrierDays: pickup.carrierDays,
    instructions: pickup.instructions,
    address:
      pickup.address === null
        ? null
        : {
            cep: pickup.address.cep,
            street: pickup.address.street,
            number: pickup.address.number,
            complement: pickup.address.complement,
            district: pickup.address.district,
            city: pickup.address.city,
            uf: pickup.address.uf,
          },
  };
}

export function buildShippingSettingsPatchBody(patch: ShippingSettingsPatch): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (patch.melhorEnvioEnabled !== undefined) body['melhorEnvioEnabled'] = patch.melhorEnvioEnabled;
  if (patch.fallbackTable !== undefined)
    body['fallbackTable'] = buildFallbackTablePayload(patch.fallbackTable);
  if (patch.pickup !== undefined) body['pickup'] = buildPickupPayload(patch.pickup);
  return body;
}

export function buildCustomShippingMethodPayload(draft: CustomShippingMethodDraft): Record<string, unknown> {
  return {
    name: draft.name,
    description: draft.description,
    priceCents: draft.priceCents,
    carrierDays: draft.carrierDays,
    cepRanges: draft.cepRanges.map((range) => ({ start: range.start, end: range.end })),
    enabled: draft.enabled,
  };
}

export function buildSyncFallbackPayload(request: SyncFallbackShippingRequest): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (request.weightStepGrams !== undefined) body['weightStepGrams'] = request.weightStepGrams;
  if (request.apply !== undefined) body['apply'] = request.apply;
  return body;
}
