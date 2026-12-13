import { useRef, useState, type SubmitEvent } from 'react';
import {
  MAX_CARRIER_DAYS,
  MAX_CEP_RANGES_PER_METHOD,
  MAX_SHIPPING_DESCRIPTION_LENGTH,
  MAX_SHIPPING_METHOD_NAME_LENGTH,
  type CustomShippingMethod,
  type CustomShippingMethodDraft,
} from '../../../domain/shippingConfig';
import { Icon } from '../../../ui/icons/Icon';
import { DrawerHeader } from '../common/DrawerHeader';
import {
  initialCustomMethodFormValues,
  parseCustomMethodForm,
  type CepRangeFormRow,
  type CustomMethodFormValues,
} from './shippingForms';

interface CustomShippingMethodEditorProps {
  readonly method: CustomShippingMethod | null;
  readonly titleId: string;
  readonly onSave: (methodId: string | null, draft: CustomShippingMethodDraft) => Promise<boolean>;
  readonly onRemove: (method: CustomShippingMethod) => void;
  readonly onClose: () => void;
}

interface CepRangesEditorProps {
  readonly rows: readonly CepRangeFormRow[];
  readonly onAdd: () => void;
  readonly onChange: (rowId: string, field: 'start' | 'end', value: string) => void;
  readonly onRemove: (rowId: string) => void;
}

function CepRangesEditor({ rows, onAdd, onChange, onRemove }: CepRangesEditorProps) {
  const canAddRange = rows.length < MAX_CEP_RANGES_PER_METHOD;

  return (
    <section className="bloco">
      <h3>Faixas de CEP atendidas (opcional)</h3>
      <p className="ajuda">
        Sem faixas cadastradas, esta modalidade aparece para qualquer CEP do Brasil. Para atender apenas uma
        cidade ou bairro, informe o CEP inicial e o CEP final.
      </p>

      {rows.length > 0 && (
        <ul className="frete-faixas">
          {rows.map((row, index) => (
            <li key={row.id} className="frete-faixa">
              <label className="campo">
                <span>CEP inicial {index + 1}</span>
                <input
                  inputMode="numeric"
                  placeholder="30000-000"
                  maxLength={12}
                  value={row.start}
                  onChange={(event) => {
                    onChange(row.id, 'start', event.target.value);
                  }}
                />
              </label>
              <label className="campo">
                <span>CEP final {index + 1}</span>
                <input
                  inputMode="numeric"
                  placeholder="30999-999"
                  maxLength={12}
                  value={row.end}
                  onChange={(event) => {
                    onChange(row.id, 'end', event.target.value);
                  }}
                />
              </label>
              <button
                type="button"
                className="btn-icone perigo frete-faixa-remover"
                aria-label={`Remover faixa de CEP ${index + 1}`}
                onClick={() => {
                  onRemove(row.id);
                }}
              >
                <Icon name="trash" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="btn btn-claro" disabled={!canAddRange} onClick={onAdd}>
        <Icon name="plus" /> Adicionar faixa de CEP
      </button>
    </section>
  );
}

/** Drawer form to create or edit an owner-defined shipping method (motoboy, flat rate, local delivery). */
export function CustomShippingMethodEditor({
  method,
  titleId,
  onSave,
  onRemove,
  onClose,
}: CustomShippingMethodEditorProps) {
  const [values, setValues] = useState<CustomMethodFormValues>(() => initialCustomMethodFormValues(method));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const rowCounterRef = useRef(values.cepRanges.length);

  const isEditing = method !== null;
  const eyebrow = isEditing ? 'editar modalidade' : 'nova modalidade';
  const title = isEditing ? method.name : 'Nova modalidade de frete';
  const submitLabel = isEditing ? 'Salvar modalidade' : 'Criar modalidade';

  function handleAddRange() {
    if (values.cepRanges.length >= MAX_CEP_RANGES_PER_METHOD) return;
    rowCounterRef.current += 1;
    const nextRow: CepRangeFormRow = { id: `faixa-nova-${rowCounterRef.current}`, start: '', end: '' };
    setValues((current) => ({ ...current, cepRanges: [...current.cepRanges, nextRow] }));
  }

  function handleRangeChange(rowId: string, field: 'start' | 'end', value: string) {
    setValues((current) => ({
      ...current,
      cepRanges: current.cepRanges.map((row) => (row.id === rowId ? { ...row, [field]: value } : row)),
    }));
  }

  function handleRangeRemove(rowId: string) {
    setValues((current) => ({
      ...current,
      cepRanges: current.cepRanges.filter((row) => row.id !== rowId),
    }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const parsed = parseCustomMethodForm(values);
    if (!parsed.ok) {
      setErrorMessage(parsed.error);
      return;
    }
    setErrorMessage(null);
    setIsSaving(true);
    await onSave(method?.id ?? null, parsed.value);
    setIsSaving(false);
  }

  return (
    <form
      className="editor"
      noValidate
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <DrawerHeader eyebrow={eyebrow} title={title} titleId={titleId} onClose={onClose} />
      <div className="gaveta-corpo">
        <section className="bloco">
          <h3>Dados da modalidade</h3>
          <label className="campo">
            <span>Nome exibido no checkout</span>
            <input
              maxLength={MAX_SHIPPING_METHOD_NAME_LENGTH}
              placeholder="Ex.: Motoboy BH (região central)"
              value={values.name}
              onChange={(event) => {
                setValues((current) => ({ ...current, name: event.target.value }));
              }}
            />
          </label>

          <label className="campo">
            <span>
              Descrição{' '}
              <small>
                (opcional · {values.description.length}/{MAX_SHIPPING_DESCRIPTION_LENGTH})
              </small>
            </span>
            <textarea
              rows={2}
              maxLength={MAX_SHIPPING_DESCRIPTION_LENGTH}
              placeholder="Ex.: Entregue em horário comercial após o término da produção."
              value={values.description}
              onChange={(event) => {
                setValues((current) => ({ ...current, description: event.target.value }));
              }}
            ></textarea>
          </label>

          <div className="grade-2">
            <label className="campo">
              <span>
                Valor <small>(0 = frete grátis)</small>
              </span>
              <span className="campo-prefixo">
                <em>R$</em>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={values.priceReais}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, priceReais: event.target.value }));
                  }}
                />
              </span>
            </label>

            <label className="campo">
              <span>Prazo de entrega</span>
              <span className="campo-sufixo">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_CARRIER_DAYS}
                  value={values.carrierDays}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, carrierDays: event.target.value }));
                  }}
                />
                <em>dias úteis</em>
              </span>
            </label>
          </div>

          <label className="switch">
            <input
              type="checkbox"
              checked={values.enabled}
              onChange={(event) => {
                setValues((current) => ({ ...current, enabled: event.target.checked }));
              }}
            />
            <span className="switch-trilho"></span>
            <em>Disponível no checkout</em>
          </label>
        </section>

        <CepRangesEditor
          rows={values.cepRanges}
          onAdd={handleAddRange}
          onChange={handleRangeChange}
          onRemove={handleRangeRemove}
        />

        {errorMessage !== null && (
          <p className="form-erro" role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      <footer className="gaveta-pe">
        {method !== null && (
          <button
            type="button"
            className="btn btn-perigo"
            disabled={isSaving}
            onClick={() => {
              onRemove(method);
            }}
          >
            <Icon name="trash" /> Remover
          </button>
        )}
        <span className="flex"></span>
        <button type="button" className="btn btn-claro" disabled={isSaving} onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={isSaving}>
          {isSaving ? 'Salvando…' : submitLabel}
        </button>
      </footer>
    </form>
  );
}
