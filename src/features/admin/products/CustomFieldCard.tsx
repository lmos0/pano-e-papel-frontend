import {
  CUSTOM_FIELD_TYPES,
  hasLengthLimit,
  MAX_CUSTOM_FIELD_LENGTH,
  type CustomFieldType,
} from '../../../domain/customFields';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import { changeCustomFieldType, type CustomFieldFormValues } from './customFieldForm';
import { isOneOf } from './productFieldProps';

const TYPE_LABELS = {
  text: 'Texto curto',
  textarea: 'Texto longo',
  select: 'Lista de opções',
} as const satisfies Record<CustomFieldType, string>;

interface CustomFieldCardProps {
  readonly values: CustomFieldFormValues;
  readonly position: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  readonly isInvalid: boolean;
  readonly onChange: (values: CustomFieldFormValues) => void;
  readonly onMove: (direction: -1 | 1) => void;
  readonly onRemove: () => void;
}

export function CustomFieldCard({
  values,
  position,
  isFirst,
  isLast,
  isInvalid,
  onChange,
  onMove,
  onRemove,
}: CustomFieldCardProps) {
  const name = values.label.trim() === '' ? `campo ${position}` : `“${values.label.trim()}”`;
  const isLabelInvalid = isInvalid && values.label.trim() === '';
  const areOptionsInvalid = isInvalid && !isLabelInvalid && values.type === 'select';

  function update<K extends keyof CustomFieldFormValues>(field: K, value: CustomFieldFormValues[K]) {
    onChange({ ...values, [field]: value });
  }

  return (
    <li className={classNames('campo-pers-cartao', isInvalid && 'invalido')}>
      <div className="campo-pers-topo">
        <span className="mao">campo {position}</span>
        <button
          type="button"
          className="btn-icone"
          disabled={isFirst}
          aria-label={`Subir ${name}`}
          onClick={() => {
            onMove(-1);
          }}
        >
          <Icon name="arrowUp" />
        </button>
        <button
          type="button"
          className="btn-icone"
          disabled={isLast}
          aria-label={`Descer ${name}`}
          onClick={() => {
            onMove(1);
          }}
        >
          <Icon name="arrowDown" />
        </button>
        <button type="button" className="btn-icone perigo" aria-label={`Remover ${name}`} onClick={onRemove}>
          <Icon name="trash" />
        </button>
      </div>
      <div className="grade-2">
        <label className={classNames('campo', isLabelInvalid && 'invalido')}>
          <span>Rótulo</span>
          <input
            placeholder="Ex.: Nome no topper"
            value={values.label}
            aria-invalid={isLabelInvalid}
            onChange={(event) => {
              update('label', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>Tipo</span>
          <select
            value={values.type}
            onChange={(event) => {
              const type = event.target.value;
              if (isOneOf(CUSTOM_FIELD_TYPES, type)) onChange(changeCustomFieldType(values, type));
            }}
          >
            {CUSTOM_FIELD_TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        {hasLengthLimit(values.type) ? (
          <label className="campo">
            <span>Limite de caracteres</span>
            <input
              type="number"
              min="1"
              max={MAX_CUSTOM_FIELD_LENGTH}
              value={values.maxLength}
              onChange={(event) => {
                update('maxLength', event.target.value);
              }}
            />
          </label>
        ) : (
          <label className={classNames('campo', areOptionsInvalid && 'invalido')}>
            <span>
              Opções <small>(uma por linha, pelo menos 2)</small>
            </span>
            <textarea
              rows={3}
              placeholder={'Rosa\nAzul-claro\nBege'}
              value={values.options}
              aria-invalid={areOptionsInvalid}
              onChange={(event) => {
                update('options', event.target.value);
              }}
            ></textarea>
          </label>
        )}
        <label className="campo">
          <span>Exemplo</span>
          <input
            placeholder="Ex.: Malu"
            value={values.placeholder}
            onChange={(event) => {
              update('placeholder', event.target.value);
            }}
          />
        </label>
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={values.isRequired}
          onChange={(event) => {
            update('isRequired', event.target.checked);
          }}
        />
        <span>Obrigatório: sem ele, o produto não vai para a sacola</span>
      </label>
    </li>
  );
}
