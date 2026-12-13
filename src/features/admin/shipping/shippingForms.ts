import type { BrazilianUf } from '../../../domain/brazilianUf';
import { formatDecimalInput, parseReais, type Cents } from '../../../domain/money';
import {
  FALLBACK_REGION_KEYS,
  formatCep,
  isValidCepDigits,
  MAX_ADDRESS_NUMBER_LENGTH,
  MAX_ADDRESS_TEXT_LENGTH,
  MAX_CARRIER_DAYS,
  MAX_CEP_RANGES_PER_METHOD,
  MAX_FALLBACK_WEIGHT_STEP_GRAMS,
  MAX_SHIPPING_CENTS,
  MAX_SHIPPING_DESCRIPTION_LENGTH,
  MAX_SHIPPING_METHOD_NAME_LENGTH,
  MAX_STREET_LENGTH,
  MIN_FALLBACK_CARRIER_DAYS,
  MIN_FALLBACK_WEIGHT_STEP_GRAMS,
  MIN_SHIPPING_METHOD_NAME_LENGTH,
  normalizeCepDigits,
  parseBrazilianUfValue,
  validateCepRangeInput,
  type CepRange,
  type CustomShippingMethod,
  type CustomShippingMethodDraft,
  type FallbackRegionKey,
  type FallbackRegionRule,
  type FallbackTableConfig,
  type PickupAddress,
  type PickupConfig,
} from '../../../domain/shippingConfig';
import { err, ok, type Result } from '../../../shared/result';

const INTEGER_PATTERN = /^\d+$/;

export interface FallbackRegionFormValues {
  readonly pacBaseReais: string;
  readonly pacDays: string;
  readonly sedexBaseReais: string;
  readonly sedexDays: string;
}

export interface FallbackTableFormValues {
  readonly weightStepGrams: string;
  readonly extraWeightStepReais: string;
  readonly regions: Readonly<Record<FallbackRegionKey, FallbackRegionFormValues>>;
}

export interface PickupFormValues {
  readonly enabled: boolean;
  readonly name: string;
  readonly priceReais: string;
  readonly carrierDays: string;
  readonly instructions: string;
  readonly hasAddress: boolean;
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement: string;
  readonly district: string;
  readonly city: string;
  readonly uf: BrazilianUf;
}

export interface CepRangeFormRow {
  readonly id: string;
  readonly start: string;
  readonly end: string;
}

export interface CustomMethodFormValues {
  readonly name: string;
  readonly description: string;
  readonly priceReais: string;
  readonly carrierDays: string;
  readonly enabled: boolean;
  readonly cepRanges: readonly CepRangeFormRow[];
}

function parseShippingReais(raw: string): Cents | null {
  const parsed = parseReais(raw);
  if (parsed === null || parsed > MAX_SHIPPING_CENTS) return null;
  return parsed;
}

function parseIntegerInRange(raw: string, min: number, max: number): number | null {
  const trimmed = raw.trim();
  if (!INTEGER_PATTERN.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

function normalizeOptionalText(raw: string, maxLength: number): Result<string | null, string> {
  const trimmed = raw.trim();
  if (trimmed === '') return ok(null);
  if (trimmed.length > maxLength) {
    return err(`O texto aceita no máximo ${maxLength} caracteres.`);
  }
  return ok(trimmed);
}

function validateMethodName(raw: string): Result<string, string> {
  const trimmed = raw.trim();
  if (trimmed.length < MIN_SHIPPING_METHOD_NAME_LENGTH || trimmed.length > MAX_SHIPPING_METHOD_NAME_LENGTH) {
    return err(
      `Informe um nome entre ${MIN_SHIPPING_METHOD_NAME_LENGTH} e ${MAX_SHIPPING_METHOD_NAME_LENGTH} caracteres.`,
    );
  }
  return ok(trimmed);
}

function regionFormValueFor(table: FallbackTableConfig, region: FallbackRegionKey): FallbackRegionFormValues {
  const rule = table.regions.find((candidate) => candidate.region === region);
  if (rule === undefined) {
    return { pacBaseReais: '0.00', pacDays: '1', sedexBaseReais: '0.00', sedexDays: '1' };
  }
  return {
    pacBaseReais: formatDecimalInput(rule.pacBaseCents),
    pacDays: String(rule.pacDays),
    sedexBaseReais: formatDecimalInput(rule.sedexBaseCents),
    sedexDays: String(rule.sedexDays),
  };
}

export function initialFallbackFormValues(table: FallbackTableConfig): FallbackTableFormValues {
  return {
    weightStepGrams: String(table.weightStepGrams),
    extraWeightStepReais: formatDecimalInput(table.extraWeightStepCents),
    regions: {
      sudeste: regionFormValueFor(table, 'sudeste'),
      sul: regionFormValueFor(table, 'sul'),
      centro_oeste: regionFormValueFor(table, 'centro_oeste'),
      nordeste: regionFormValueFor(table, 'nordeste'),
      norte: regionFormValueFor(table, 'norte'),
    },
  };
}

function parseRegionRule(
  baseRule: FallbackRegionRule,
  values: FallbackRegionFormValues,
): Result<FallbackRegionRule, string> {
  const pacBaseCents = parseShippingReais(values.pacBaseReais);
  const sedexBaseCents = parseShippingReais(values.sedexBaseReais);
  if (pacBaseCents === null || sedexBaseCents === null) {
    return err(`Confira os valores em reais de ${baseRule.label}.`);
  }
  const pacDays = parseIntegerInRange(values.pacDays, MIN_FALLBACK_CARRIER_DAYS, MAX_CARRIER_DAYS);
  const sedexDays = parseIntegerInRange(values.sedexDays, MIN_FALLBACK_CARRIER_DAYS, MAX_CARRIER_DAYS);
  if (pacDays === null || sedexDays === null) {
    return err(
      `Os prazos de ${baseRule.label} precisam ficar entre ${MIN_FALLBACK_CARRIER_DAYS} e ${MAX_CARRIER_DAYS} dias úteis.`,
    );
  }
  return ok({ ...baseRule, pacBaseCents, pacDays, sedexBaseCents, sedexDays });
}

export function parseWeightStepGrams(raw: string): Result<number, string> {
  const weightStepGrams = parseIntegerInRange(
    raw,
    MIN_FALLBACK_WEIGHT_STEP_GRAMS,
    MAX_FALLBACK_WEIGHT_STEP_GRAMS,
  );
  if (weightStepGrams === null) {
    return err(
      `A faixa de peso adicional precisa ficar entre ${MIN_FALLBACK_WEIGHT_STEP_GRAMS} g e ${MAX_FALLBACK_WEIGHT_STEP_GRAMS} g.`,
    );
  }
  return ok(weightStepGrams);
}

export function parseFallbackTableForm(
  values: FallbackTableFormValues,
  base: FallbackTableConfig,
): Result<FallbackTableConfig, string> {
  const weightStep = parseWeightStepGrams(values.weightStepGrams);
  if (!weightStep.ok) return weightStep;
  const extraWeightStepCents = parseShippingReais(values.extraWeightStepReais);
  if (extraWeightStepCents === null) {
    return err('Informe um valor válido para o adicional por faixa de peso.');
  }

  const parsedRegions: FallbackRegionRule[] = [];
  for (const key of FALLBACK_REGION_KEYS) {
    const baseRule = base.regions.find((rule) => rule.region === key);
    if (baseRule === undefined) return err('Tabela de regiões incompleta.');
    const parsed = parseRegionRule(baseRule, values.regions[key]);
    if (!parsed.ok) return parsed;
    parsedRegions.push(parsed.value);
  }

  return ok({ weightStepGrams: weightStep.value, extraWeightStepCents, regions: parsedRegions });
}

const EMPTY_PICKUP_ADDRESS_FIELDS = {
  hasAddress: false,
  cep: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  uf: 'MG',
} as const satisfies Pick<
  PickupFormValues,
  'hasAddress' | 'cep' | 'street' | 'number' | 'complement' | 'district' | 'city' | 'uf'
>;

function initialPickupAddressFields(address: PickupAddress | null) {
  if (address === null) return EMPTY_PICKUP_ADDRESS_FIELDS;
  return {
    hasAddress: true,
    cep: formatCep(address.cep),
    street: address.street,
    number: address.number,
    complement: address.complement ?? '',
    district: address.district,
    city: address.city,
    uf: address.uf,
  };
}

export function initialPickupFormValues(pickup: PickupConfig): PickupFormValues {
  return {
    enabled: pickup.enabled,
    name: pickup.name,
    priceReais: formatDecimalInput(pickup.priceCents),
    carrierDays: String(pickup.carrierDays),
    instructions: pickup.instructions ?? '',
    ...initialPickupAddressFields(pickup.address),
  };
}

function parseRequiredAddressText(raw: string, maxLength: number): Result<string, string> {
  const trimmed = raw.trim();
  if (trimmed === '') return err('Preencha rua, número, bairro e cidade do endereço de retirada.');
  if (trimmed.length > maxLength) {
    return err('Algum campo do endereço de retirada passou do tamanho máximo.');
  }
  return ok(trimmed);
}

function parsePickupAddressForm(values: PickupFormValues): Result<PickupAddress, string> {
  const cep = normalizeCepDigits(values.cep);
  if (!isValidCepDigits(cep)) return err('Informe um CEP de retirada com 8 dígitos.');

  const street = parseRequiredAddressText(values.street, MAX_STREET_LENGTH);
  if (!street.ok) return street;
  const number = parseRequiredAddressText(values.number, MAX_ADDRESS_NUMBER_LENGTH);
  if (!number.ok) return number;
  const district = parseRequiredAddressText(values.district, MAX_ADDRESS_TEXT_LENGTH);
  if (!district.ok) return district;
  const city = parseRequiredAddressText(values.city, MAX_ADDRESS_TEXT_LENGTH);
  if (!city.ok) return city;

  const uf = parseBrazilianUfValue(values.uf);
  if (uf === null) return err('Selecione a UF do endereço de retirada.');
  const complement = normalizeOptionalText(values.complement, MAX_ADDRESS_TEXT_LENGTH);
  if (!complement.ok) return err('O complemento aceita no máximo 120 caracteres.');

  return ok({
    cep,
    street: street.value,
    number: number.value,
    complement: complement.value,
    district: district.value,
    city: city.value,
    uf,
  });
}

export function parsePickupForm(values: PickupFormValues): Result<PickupConfig, string> {
  const name = validateMethodName(values.name);
  if (!name.ok) return name;

  const priceCents = parseShippingReais(values.priceReais);
  if (priceCents === null) return err('Informe uma taxa válida em reais (ou 0 para retirada grátis).');

  const carrierDays = parseIntegerInRange(values.carrierDays, 0, MAX_CARRIER_DAYS);
  if (carrierDays === null) {
    return err(`O prazo adicional precisa ficar entre 0 e ${MAX_CARRIER_DAYS} dias úteis.`);
  }

  const instructions = normalizeOptionalText(values.instructions, MAX_SHIPPING_DESCRIPTION_LENGTH);
  if (!instructions.ok) {
    return err(`As instruções aceitam no máximo ${MAX_SHIPPING_DESCRIPTION_LENGTH} caracteres.`);
  }

  if (!values.hasAddress) {
    return ok({
      enabled: values.enabled,
      name: name.value,
      priceCents,
      carrierDays,
      instructions: instructions.value,
      address: null,
    });
  }

  const address = parsePickupAddressForm(values);
  if (!address.ok) return address;
  return ok({
    enabled: values.enabled,
    name: name.value,
    priceCents,
    carrierDays,
    instructions: instructions.value,
    address: address.value,
  });
}

export function initialCustomMethodFormValues(method: CustomShippingMethod | null): CustomMethodFormValues {
  if (method === null) {
    return {
      name: '',
      description: '',
      priceReais: '0.00',
      carrierDays: '1',
      enabled: true,
      cepRanges: [],
    };
  }
  return {
    name: method.name,
    description: method.description ?? '',
    priceReais: formatDecimalInput(method.priceCents),
    carrierDays: String(method.carrierDays),
    enabled: method.enabled,
    cepRanges: method.cepRanges.map((range, index) => ({
      id: `faixa-${index + 1}`,
      start: formatCep(range.start),
      end: formatCep(range.end),
    })),
  };
}

function parseCepRangeRows(rows: readonly CepRangeFormRow[]): Result<readonly CepRange[], string> {
  if (rows.length > MAX_CEP_RANGES_PER_METHOD) {
    return err(`Cada modalidade aceita no máximo ${MAX_CEP_RANGES_PER_METHOD} faixas de CEP.`);
  }
  const ranges: CepRange[] = [];
  for (const row of rows) {
    const parsed = validateCepRangeInput(row.start, row.end);
    if (!parsed.ok) return parsed;
    ranges.push(parsed.value);
  }
  return ok(ranges);
}

export function parseCustomMethodForm(
  values: CustomMethodFormValues,
): Result<CustomShippingMethodDraft, string> {
  const name = validateMethodName(values.name);
  if (!name.ok) return name;

  const description = normalizeOptionalText(values.description, MAX_SHIPPING_DESCRIPTION_LENGTH);
  if (!description.ok) {
    return err(`A descrição aceita no máximo ${MAX_SHIPPING_DESCRIPTION_LENGTH} caracteres.`);
  }

  const priceCents = parseShippingReais(values.priceReais);
  if (priceCents === null) return err('Informe um valor válido em reais (ou 0 para frete grátis).');

  const carrierDays = parseIntegerInRange(values.carrierDays, 0, MAX_CARRIER_DAYS);
  if (carrierDays === null) {
    return err(`O prazo de entrega precisa ficar entre 0 e ${MAX_CARRIER_DAYS} dias úteis.`);
  }

  const cepRanges = parseCepRangeRows(values.cepRanges);
  if (!cepRanges.ok) return cepRanges;

  return ok({
    name: name.value,
    description: description.value,
    priceCents,
    carrierDays,
    cepRanges: cepRanges.value,
    enabled: values.enabled,
  });
}
