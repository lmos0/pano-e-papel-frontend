import { useEffect, useId, useRef, useState, type RefObject, type SubmitEvent } from 'react';
import { clampQuantity, MIN_LINE_QUANTITY } from '../../domain/cart';
import { isCustomizable, type Product } from '../../domain/catalog';
import type { CustomField } from '../../domain/customFields';
import { formatMoney } from '../../domain/money';

const MAX_NOTE_LENGTH = 120;

interface ProductFormProps {
  readonly product: Product;
  readonly categoryName: string;
  readonly titleId: string;
  readonly onSubmit: (
    product: Product,
    quantity: number,
    note: string,
    customization?: Readonly<Record<string, string>>,
  ) => void;
}

function resolveFields(product: Product): readonly CustomField[] {
  if (product.customFields !== undefined && product.customFields.length > 0) {
    return product.customFields;
  }
  if (product.personalizationPrompt === null) return [];
  return [
    {
      id: 'personalizacao',
      key: 'personalizacao',
      label: product.personalizationPrompt,
      type: 'text',
      isRequired: true,
      maxLength: MAX_NOTE_LENGTH,
      options: [],
      placeholder: 'Escreva aqui',
    },
  ];
}

function fieldKeyOf(field: CustomField): string {
  return field.key !== undefined && field.key !== '' ? field.key : field.id;
}

interface CustomFieldControlProps {
  readonly field: CustomField;
  readonly value: string;
  readonly isInvalid: boolean;
  readonly errorId: string;
  readonly inputRef?: RefObject<HTMLInputElement | null>;
  readonly onChange: (nextValue: string) => void;
}

function CustomFieldControl({
  field,
  value,
  isInvalid,
  errorId,
  inputRef,
  onChange,
}: CustomFieldControlProps) {
  const placeholder = field.placeholder !== '' ? field.placeholder : 'Escreva aqui';
  const maxLength = field.maxLength ?? MAX_NOTE_LENGTH;

  if (field.type === 'select') {
    return (
      <select
        name={fieldKeyOf(field)}
        required={field.isRequired}
        value={value}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        <option value="">Escolha uma opção</option>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === 'textarea') {
    return (
      <textarea
        name={fieldKeyOf(field)}
        required={field.isRequired}
        maxLength={maxLength}
        rows={3}
        placeholder={placeholder}
        value={value}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    );
  }

  return (
    <input
      ref={inputRef}
      name={fieldKeyOf(field)}
      required={field.isRequired}
      maxLength={maxLength}
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      aria-invalid={isInvalid}
      aria-describedby={isInvalid ? errorId : undefined}
      onChange={(event) => {
        onChange(event.target.value);
      }}
    />
  );
}

function buildCustomizationPayload(
  fields: readonly CustomField[],
  values: Readonly<Record<string, string>>,
): { readonly note: string; readonly customization: Readonly<Record<string, string>> } {
  const customization: Record<string, string> = {};
  const parts: string[] = [];

  for (const field of fields) {
    const key = fieldKeyOf(field);
    const trimmed = (values[key] ?? '').trim();
    if (trimmed === '') continue;
    customization[key] = trimmed;
    parts.push(fields.length === 1 ? trimmed : `${field.label}: ${trimmed}`);
  }

  return { note: parts.join(' · '), customization };
}

export function ProductForm({ product, categoryName, titleId, onSubmit }: ProductFormProps) {
  const fields = resolveFields(product);
  const [quantity, setQuantity] = useState(MIN_LINE_QUANTITY);
  const [values, setValues] = useState<Readonly<Record<string, string>>>({});
  const [hasError, setHasError] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const errorId = useId();
  const needsCustomization = isCustomizable(product);
  const isOutOfStock = product.stock === 0;

  useEffect(() => {
    (firstInputRef.current ?? submitButtonRef.current)?.focus();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const missingRequired = fields.some(
      (field) => field.isRequired && (values[fieldKeyOf(field)] ?? '').trim() === '',
    );
    if (missingRequired) {
      setHasError(true);
      firstInputRef.current?.focus();
      return;
    }

    if (fields.length === 0) {
      onSubmit(product, quantity, '');
      return;
    }

    const { note, customization } = buildCustomizationPayload(fields, values);
    onSubmit(product, quantity, note, customization);
  }

  const highlights =
    product.highlights !== undefined && product.highlights.length > 0
      ? product.highlights
      : [
          'Feito à mão no ateliê',
          `Produção em até ${product.productionDays} dias úteis`,
          needsCustomization ? 'Personalizado para a sua festa' : 'Pronta entrega a confirmar',
        ];

  return (
    <form className="pp-modal-info" noValidate onSubmit={handleSubmit}>
      <p className="card-cat">{categoryName}</p>
      <h2 id={titleId} className="pp-modal-nome">
        {product.name}
      </h2>
      <p className="pp-modal-preco">{formatMoney(product.priceCents)}</p>
      <p className="pp-modal-desc">{product.description}</p>
      <ul className="pp-modal-lista">
        {highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {fields.map((field, index) => {
        const key = fieldKeyOf(field);
        const value = values[key] ?? '';
        const isInvalid = hasError && field.isRequired && value.trim() === '';
        return (
          <label key={field.id} className="campo">
            <span>{field.label}</span>
            <CustomFieldControl
              field={field}
              value={value}
              isInvalid={isInvalid}
              errorId={errorId}
              {...(index === 0 && field.type === 'text' ? { inputRef: firstInputRef } : {})}
              onChange={(nextValue) => {
                setValues((current) => ({ ...current, [key]: nextValue }));
                setHasError(false);
              }}
            />
          </label>
        );
      })}
      {hasError && (
        <p id={errorId} className="campo-erro" role="alert">
          Escreva a personalização para continuar.
        </p>
      )}
      <div className="pp-modal-acoes">
        <div className="qtd">
          <button
            type="button"
            aria-label="Diminuir"
            onClick={() => {
              setQuantity((current) => clampQuantity(current - 1));
            }}
          >
            −
          </button>
          <input name="quantity" value={quantity} inputMode="numeric" aria-label="Quantidade" readOnly />
          <button
            type="button"
            aria-label="Aumentar"
            onClick={() => {
              setQuantity((current) => clampQuantity(current + 1));
            }}
          >
            +
          </button>
        </div>
        <button ref={submitButtonRef} type="submit" className="btn btn-primario" disabled={isOutOfStock}>
          {isOutOfStock ? 'Produto esgotado' : 'Adicionar à sacola'}
        </button>
      </div>
    </form>
  );
}
