import { BRAZILIAN_UFS, type BrazilianUf } from './brazilianUf';
import { toCents, ZERO_CENTS, type Cents } from './money';
import { err, ok, type Result } from '../shared/result';

export const FALLBACK_REGION_KEYS = ['sudeste', 'sul', 'centro_oeste', 'nordeste', 'norte'] as const;
export type FallbackRegionKey = (typeof FALLBACK_REGION_KEYS)[number];

export const MIN_FALLBACK_WEIGHT_STEP_GRAMS = 100;
export const MAX_FALLBACK_WEIGHT_STEP_GRAMS = 30_000;
export const MIN_FALLBACK_CARRIER_DAYS = 1;
export const MAX_CARRIER_DAYS = 60;
export const MIN_SHIPPING_METHOD_NAME_LENGTH = 2;
export const MAX_SHIPPING_METHOD_NAME_LENGTH = 100;
export const MAX_SHIPPING_DESCRIPTION_LENGTH = 300;
export const MAX_CEP_RANGES_PER_METHOD = 20;
export const MAX_CUSTOM_SHIPPING_METHODS = 50;
export const MAX_SHIPPING_CENTS = 100_000_000;
export const MAX_STREET_LENGTH = 200;
export const MAX_ADDRESS_NUMBER_LENGTH = 30;
export const MAX_ADDRESS_TEXT_LENGTH = 120;

export const DEFAULT_PICKUP_NAME = 'Retirada no ateliê';

const CEP_DIGITS_PATTERN = /^\d{8}$/;

export interface FallbackRegionMetadata {
  readonly region: FallbackRegionKey;
  readonly label: string;
  readonly cepPrefixes: readonly string[];
}

export const FALLBACK_REGION_METADATA: Readonly<Record<FallbackRegionKey, FallbackRegionMetadata>> = {
  sudeste: {
    region: 'sudeste',
    label: 'Sudeste (SP, RJ, ES, MG)',
    cepPrefixes: ['0', '1', '2', '3'],
  },
  sul: {
    region: 'sul',
    label: 'Sul (PR, SC, RS)',
    cepPrefixes: ['8', '9'],
  },
  centro_oeste: {
    region: 'centro_oeste',
    label: 'Centro-Oeste (DF, GO, TO, MT, MS)',
    cepPrefixes: ['7'],
  },
  nordeste: {
    region: 'nordeste',
    label: 'Nordeste (BA, SE, PE, AL, PB, RN, CE, PI, MA)',
    cepPrefixes: ['4', '5'],
  },
  norte: {
    region: 'norte',
    label: 'Norte (PA, AP, AM, RR, AC, RO)',
    cepPrefixes: ['6'],
  },
};

export interface FallbackRegionRule {
  readonly region: FallbackRegionKey;
  readonly label: string;
  readonly cepPrefixes: readonly string[];
  readonly pacBaseCents: Cents;
  readonly pacDays: number;
  readonly sedexBaseCents: Cents;
  readonly sedexDays: number;
}

export interface FallbackTableConfig {
  readonly weightStepGrams: number;
  readonly extraWeightStepCents: Cents;
  readonly regions: readonly FallbackRegionRule[];
}

export interface PickupAddress {
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement: string | null;
  readonly district: string;
  readonly city: string;
  readonly uf: BrazilianUf;
}

export interface PickupConfig {
  readonly enabled: boolean;
  readonly name: string;
  readonly priceCents: Cents;
  readonly carrierDays: number;
  readonly instructions: string | null;
  readonly address: PickupAddress | null;
}

export interface CepRange {
  readonly start: string;
  readonly end: string;
}

export interface CustomShippingMethod {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly priceCents: Cents;
  readonly carrierDays: number;
  readonly cepRanges: readonly CepRange[];
  readonly enabled: boolean;
  readonly position: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CustomShippingMethodDraft {
  readonly name: string;
  readonly description: string | null;
  readonly priceCents: Cents;
  readonly carrierDays: number;
  readonly cepRanges: readonly CepRange[];
  readonly enabled: boolean;
}

export interface ShippingSettingsPatch {
  readonly melhorEnvioEnabled?: boolean;
  readonly fallbackTable?: FallbackTableConfig;
  readonly pickup?: PickupConfig;
}

export interface AdminShippingConfig {
  readonly melhorEnvioEnabled: boolean;
  readonly melhorEnvioConfigured: boolean;
  readonly fallbackTable: FallbackTableConfig;
  readonly pickup: PickupConfig;
  readonly customMethods: readonly CustomShippingMethod[];
  readonly updatedAt: string;
}

export interface SyncFallbackShippingRequest {
  readonly weightStepGrams?: number;
  readonly apply?: boolean;
}

export interface SyncFallbackShippingResult {
  readonly applied: boolean;
  readonly originCep: string;
  readonly fallbackTable: FallbackTableConfig;
  readonly config: AdminShippingConfig;
}

function buildFallbackRegionRule(
  region: FallbackRegionKey,
  pacBaseCents: number,
  pacDays: number,
  sedexBaseCents: number,
  sedexDays: number,
): FallbackRegionRule {
  const metadata = FALLBACK_REGION_METADATA[region];
  return {
    region: metadata.region,
    label: metadata.label,
    cepPrefixes: metadata.cepPrefixes,
    pacBaseCents: toCents(pacBaseCents),
    pacDays,
    sedexBaseCents: toCents(sedexBaseCents),
    sedexDays,
  };
}

export const DEFAULT_FALLBACK_TABLE_CONFIG: FallbackTableConfig = {
  weightStepGrams: 500,
  extraWeightStepCents: toCents(350),
  regions: [
    buildFallbackRegionRule('sudeste', 2_190, 6, 3_490, 3),
    buildFallbackRegionRule('sul', 2_690, 7, 4_190, 3),
    buildFallbackRegionRule('centro_oeste', 2_890, 8, 4_490, 4),
    buildFallbackRegionRule('nordeste', 3_390, 10, 5_290, 5),
    buildFallbackRegionRule('norte', 3_890, 12, 5_990, 6),
  ],
};

export const DEFAULT_PICKUP_CONFIG: PickupConfig = {
  enabled: false,
  name: DEFAULT_PICKUP_NAME,
  priceCents: ZERO_CENTS,
  carrierDays: 0,
  instructions: null,
  address: null,
};

export const DEFAULT_ADMIN_SHIPPING_CONFIG: AdminShippingConfig = {
  melhorEnvioEnabled: true,
  melhorEnvioConfigured: false,
  fallbackTable: DEFAULT_FALLBACK_TABLE_CONFIG,
  pickup: DEFAULT_PICKUP_CONFIG,
  customMethods: [],
  updatedAt: '2026-12-10T15:00:00.000Z',
};

export function normalizeCepDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function isValidCepDigits(digits: string): boolean {
  return CEP_DIGITS_PATTERN.test(digits);
}

export function formatCep(raw: string): string {
  const digits = normalizeCepDigits(raw);
  if (digits.length !== 8) return raw.trim();
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatCepRange(range: CepRange): string {
  const start = formatCep(range.start);
  const end = formatCep(range.end);
  return start === end ? start : `${start} a ${end}`;
}

export function parseBrazilianUfValue(raw: string): BrazilianUf | null {
  const normalized = raw.trim().toUpperCase();
  return BRAZILIAN_UFS.find((uf) => uf === normalized) ?? null;
}

export function validateCepRangeInput(startRaw: string, endRaw: string): Result<CepRange, string> {
  const start = normalizeCepDigits(startRaw);
  const end = normalizeCepDigits(endRaw);
  if (!isValidCepDigits(start) || !isValidCepDigits(end)) {
    return err('Informe CEP inicial e final com 8 dígitos.');
  }
  if (start > end) {
    return err('O CEP inicial precisa ser menor ou igual ao CEP final.');
  }
  return ok({ start, end });
}

export function canAddCustomShippingMethod(methods: readonly CustomShippingMethod[]): boolean {
  return methods.length < MAX_CUSTOM_SHIPPING_METHODS;
}

export function applyShippingSettingsPatch(
  current: AdminShippingConfig,
  patch: ShippingSettingsPatch,
  updatedAt: string,
): AdminShippingConfig {
  return {
    ...current,
    melhorEnvioEnabled: patch.melhorEnvioEnabled ?? current.melhorEnvioEnabled,
    fallbackTable: patch.fallbackTable ?? current.fallbackTable,
    pickup: patch.pickup ?? current.pickup,
    updatedAt,
  };
}

export function upsertCustomShippingMethod(
  methods: readonly CustomShippingMethod[],
  saved: CustomShippingMethod,
): readonly CustomShippingMethod[] {
  const exists = methods.some((method) => method.id === saved.id);
  if (!exists) return [...methods, saved];
  return methods.map((method) => (method.id === saved.id ? saved : method));
}

export function removeCustomShippingMethod(
  methods: readonly CustomShippingMethod[],
  methodId: string,
): readonly CustomShippingMethod[] {
  return methods.filter((method) => method.id !== methodId);
}

export function nextCustomMethodPosition(methods: readonly CustomShippingMethod[]): number {
  return methods.reduce((max, method) => Math.max(max, method.position), -1) + 1;
}
