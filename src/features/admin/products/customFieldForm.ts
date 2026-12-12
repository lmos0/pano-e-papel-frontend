import {
  defaultMaxLength,
  hasLengthLimit,
  MAX_CUSTOM_FIELD_LENGTH,
  MIN_SELECT_OPTIONS,
  type CustomField,
  type CustomFieldType,
} from '../../../domain/customFields';
import { err, ok, type Result } from '../../../shared/result';

/** A personalization field as typed in the editor: numbers and lists are still text. */
export interface CustomFieldFormValues {
  readonly id: string;
  readonly label: string;
  readonly type: CustomFieldType;
  readonly isRequired: boolean;
  readonly maxLength: string;
  /** One option per line. */
  readonly options: string;
  readonly placeholder: string;
}

export function toCustomFieldFormValues(field: CustomField): CustomFieldFormValues {
  return {
    id: field.id,
    label: field.label,
    type: field.type,
    isRequired: field.isRequired,
    maxLength: field.maxLength === null ? '' : String(field.maxLength),
    options: field.options.join('\n'),
    placeholder: field.placeholder,
  };
}

export function newCustomFieldFormValues(id: string): CustomFieldFormValues {
  return {
    id,
    label: '',
    type: 'text',
    isRequired: true,
    maxLength: String(defaultMaxLength('text')),
    options: '',
    placeholder: '',
  };
}

/** Switching the type keeps what was typed but resets the limit to the new type's default. */
export function changeCustomFieldType(
  values: CustomFieldFormValues,
  type: CustomFieldType,
): CustomFieldFormValues {
  const maxLength = defaultMaxLength(type);
  return { ...values, type, maxLength: maxLength === null ? '' : String(maxLength) };
}

export function splitLines(text: string): readonly string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

function parseMaxLength(values: CustomFieldFormValues): number | null {
  if (!hasLengthLimit(values.type)) return null;
  const parsed = Number.parseInt(values.maxLength, 10);
  if (Number.isNaN(parsed)) return defaultMaxLength(values.type);
  return Math.min(MAX_CUSTOM_FIELD_LENGTH, Math.max(1, parsed));
}

function parseCustomField(values: CustomFieldFormValues): CustomField | null {
  const label = values.label.trim();
  const options = values.type === 'select' ? splitLines(values.options) : [];
  if (label === '') return null;
  if (values.type === 'select' && options.length < MIN_SELECT_OPTIONS) return null;
  return {
    id: values.id,
    label,
    type: values.type,
    isRequired: values.isRequired,
    maxLength: parseMaxLength(values),
    options,
    placeholder: values.placeholder.trim(),
  };
}

/** Every field needs a label, and a list needs at least two options; the error lists the invalid ids. */
export function parseCustomFields(
  fields: readonly CustomFieldFormValues[],
): Result<readonly CustomField[], readonly string[]> {
  const parsed = fields.map((values) => ({ id: values.id, field: parseCustomField(values) }));
  const invalidIds = parsed.filter(({ field }) => field === null).map(({ id }) => id);
  if (invalidIds.length > 0) return err(invalidIds);
  return ok(parsed.flatMap(({ field }) => (field === null ? [] : [field])));
}
