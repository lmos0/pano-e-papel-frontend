import { useState, type SubmitEvent } from 'react';
import { BRAZILIAN_UFS } from '../../../domain/brazilianUf';
import {
  MAX_ADDRESS_NUMBER_LENGTH,
  MAX_ADDRESS_TEXT_LENGTH,
  MAX_CARRIER_DAYS,
  MAX_SHIPPING_DESCRIPTION_LENGTH,
  MAX_SHIPPING_METHOD_NAME_LENGTH,
  MAX_STREET_LENGTH,
  parseBrazilianUfValue,
  type PickupConfig,
} from '../../../domain/shippingConfig';
import { initialPickupFormValues, parsePickupForm, type PickupFormValues } from './shippingForms';

interface PickupSectionProps {
  readonly pickup: PickupConfig;
  readonly onSave: (pickup: PickupConfig) => Promise<boolean>;
}

interface PickupAddressFieldsProps {
  readonly values: PickupFormValues;
  readonly onFieldChange: <K extends keyof PickupFormValues>(field: K, value: PickupFormValues[K]) => void;
}

function PickupAddressFields({ values, onFieldChange }: PickupAddressFieldsProps) {
  return (
    <div className="frete-endereco">
      <div className="grade-2">
        <label className="campo">
          <span>CEP de retirada</span>
          <input
            inputMode="numeric"
            placeholder="30130-151"
            maxLength={12}
            value={values.cep}
            onChange={(event) => {
              onFieldChange('cep', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>Bairro</span>
          <input
            maxLength={MAX_ADDRESS_TEXT_LENGTH}
            value={values.district}
            onChange={(event) => {
              onFieldChange('district', event.target.value);
            }}
          />
        </label>
      </div>

      <div className="grade-2">
        <label className="campo">
          <span>Rua</span>
          <input
            maxLength={MAX_STREET_LENGTH}
            value={values.street}
            onChange={(event) => {
              onFieldChange('street', event.target.value);
            }}
          />
        </label>
        <div className="grade-2">
          <label className="campo">
            <span>Número</span>
            <input
              maxLength={MAX_ADDRESS_NUMBER_LENGTH}
              value={values.number}
              onChange={(event) => {
                onFieldChange('number', event.target.value);
              }}
            />
          </label>
          <label className="campo">
            <span>Complemento</span>
            <input
              maxLength={MAX_ADDRESS_TEXT_LENGTH}
              value={values.complement}
              onChange={(event) => {
                onFieldChange('complement', event.target.value);
              }}
            />
          </label>
        </div>
      </div>

      <div className="grade-2">
        <label className="campo">
          <span>Cidade</span>
          <input
            maxLength={MAX_ADDRESS_TEXT_LENGTH}
            value={values.city}
            onChange={(event) => {
              onFieldChange('city', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>UF</span>
          <select
            value={values.uf}
            onChange={(event) => {
              const uf = parseBrazilianUfValue(event.target.value);
              if (uf !== null) onFieldChange('uf', uf);
            }}
          >
            {BRAZILIAN_UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

/** Studio pickup settings: availability, display name, optional fee/days, instructions and pickup address. */
export function PickupSection({ pickup, onSave }: PickupSectionProps) {
  const [values, setValues] = useState<PickupFormValues>(() => initialPickupFormValues(pickup));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function updateField<K extends keyof PickupFormValues>(field: K, value: PickupFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const parsed = parsePickupForm(values);
    if (!parsed.ok) {
      setErrorMessage(parsed.error);
      return;
    }
    setErrorMessage(null);
    setIsSaving(true);
    await onSave(parsed.value);
    setIsSaving(false);
  }

  return (
    <form
      className="painel"
      noValidate
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <header className="painel-topo">
        <div>
          <h2>Retirada no ateliê</h2>
          <p className="ajuda">
            Permite que a cliente busque o pedido pronto diretamente no ateliê, sem pagar entrega.
          </p>
        </div>
      </header>

      <label className="switch">
        <input
          type="checkbox"
          checked={values.enabled}
          onChange={(event) => {
            updateField('enabled', event.target.checked);
          }}
        />
        <span className="switch-trilho"></span>
        <em>Oferecer retirada no ateliê no checkout</em>
      </label>

      <div className="grade-2">
        <label className="campo">
          <span>Nome da opção no checkout</span>
          <input
            maxLength={MAX_SHIPPING_METHOD_NAME_LENGTH}
            value={values.name}
            onChange={(event) => {
              updateField('name', event.target.value);
            }}
          />
        </label>
        <div className="grade-2">
          <label className="campo">
            <span>
              Taxa de retirada <small>(0 = grátis)</small>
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
                  updateField('priceReais', event.target.value);
                }}
              />
            </span>
          </label>
          <label className="campo">
            <span>Prazo extra após produção</span>
            <span className="campo-sufixo">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_CARRIER_DAYS}
                value={values.carrierDays}
                onChange={(event) => {
                  updateField('carrierDays', event.target.value);
                }}
              />
              <em>dias úteis</em>
            </span>
          </label>
        </div>
      </div>

      <label className="campo">
        <span>
          Instruções para a cliente{' '}
          <small>
            (opcional · {values.instructions.length}/{MAX_SHIPPING_DESCRIPTION_LENGTH})
          </small>
        </span>
        <textarea
          rows={2}
          maxLength={MAX_SHIPPING_DESCRIPTION_LENGTH}
          placeholder="Ex.: Retirada de segunda a sexta, das 9h às 17h, com horário combinado."
          value={values.instructions}
          onChange={(event) => {
            updateField('instructions', event.target.value);
          }}
        ></textarea>
      </label>

      <label className="check frete-check-endereco">
        <input
          type="checkbox"
          checked={values.hasAddress}
          onChange={(event) => {
            updateField('hasAddress', event.target.checked);
          }}
        />
        <span>Informar endereço de retirada</span>
      </label>

      {values.hasAddress && <PickupAddressFields values={values} onFieldChange={updateField} />}

      {errorMessage !== null && (
        <p className="form-erro" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="config-pe">
        <button type="submit" className="btn btn-primario" disabled={isSaving}>
          {isSaving ? 'Salvando…' : 'Salvar retirada'}
        </button>
      </div>
    </form>
  );
}
