import { useId, useState, type SubmitEvent } from 'react';
import {
  MAX_CARRIER_DAYS,
  MAX_FALLBACK_WEIGHT_STEP_GRAMS,
  MIN_FALLBACK_CARRIER_DAYS,
  MIN_FALLBACK_WEIGHT_STEP_GRAMS,
  type FallbackRegionKey,
  type FallbackRegionRule,
  type FallbackTableConfig,
} from '../../../domain/shippingConfig';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import {
  initialFallbackFormValues,
  parseFallbackTableForm,
  parseWeightStepGrams,
  type FallbackRegionFormValues,
  type FallbackTableFormValues,
} from './shippingForms';

interface FallbackTableSectionProps {
  readonly fallbackTable: FallbackTableConfig;
  readonly isFallbackInUse: boolean;
  readonly isSyncing: boolean;
  readonly syncUnavailableReason: string | null;
  readonly onSave: (fallbackTable: FallbackTableConfig) => Promise<boolean>;
  readonly onRequestSync: (weightStepGrams: number) => void;
}

interface FallbackRegionRowProps {
  readonly rule: FallbackRegionRule;
  readonly values: FallbackRegionFormValues;
  readonly onFieldChange: (field: keyof FallbackRegionFormValues, value: string) => void;
}

function FallbackRegionRow({ rule, values, onFieldChange }: FallbackRegionRowProps) {
  return (
    <tr>
      <td>
        <div className="cel-2">
          <strong>{rule.label}</strong>
          <small>CEPs iniciados em {rule.cepPrefixes.join(', ')}</small>
        </div>
      </td>
      <td>
        <label className="preco frete-input-preco">
          <span>R$</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={values.pacBaseReais}
            aria-label={`PAC valor base ${rule.label}`}
            onChange={(event) => {
              onFieldChange('pacBaseReais', event.target.value);
            }}
          />
        </label>
      </td>
      <td>
        <label className="frete-input-dias">
          <input
            type="number"
            inputMode="numeric"
            min={MIN_FALLBACK_CARRIER_DAYS}
            max={MAX_CARRIER_DAYS}
            value={values.pacDays}
            aria-label={`PAC prazo ${rule.label}`}
            onChange={(event) => {
              onFieldChange('pacDays', event.target.value);
            }}
          />
          <span>dias</span>
        </label>
      </td>
      <td>
        <label className="preco frete-input-preco">
          <span>R$</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={values.sedexBaseReais}
            aria-label={`SEDEX valor base ${rule.label}`}
            onChange={(event) => {
              onFieldChange('sedexBaseReais', event.target.value);
            }}
          />
        </label>
      </td>
      <td>
        <label className="frete-input-dias">
          <input
            type="number"
            inputMode="numeric"
            min={MIN_FALLBACK_CARRIER_DAYS}
            max={MAX_CARRIER_DAYS}
            value={values.sedexDays}
            aria-label={`SEDEX prazo ${rule.label}`}
            onChange={(event) => {
              onFieldChange('sedexDays', event.target.value);
            }}
          />
          <span>dias</span>
        </label>
      </td>
    </tr>
  );
}

type FallbackTableFormProps = Omit<FallbackTableSectionProps, 'isFallbackInUse'>;

function FallbackTableForm({
  fallbackTable,
  isSyncing,
  syncUnavailableReason,
  onSave,
  onRequestSync,
}: FallbackTableFormProps) {
  const [values, setValues] = useState<FallbackTableFormValues>(() =>
    initialFallbackFormValues(fallbackTable),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isBusy = isSaving || isSyncing;

  function updateRegion(region: FallbackRegionKey, field: keyof FallbackRegionFormValues, value: string) {
    setValues((current) => ({
      ...current,
      regions: {
        ...current.regions,
        [region]: { ...current.regions[region], [field]: value },
      },
    }));
  }

  function handleSyncClick() {
    if (isBusy || syncUnavailableReason !== null) return;
    const weightStep = parseWeightStepGrams(values.weightStepGrams);
    if (!weightStep.ok) {
      setErrorMessage(weightStep.error);
      return;
    }
    setErrorMessage(null);
    onRequestSync(weightStep.value);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const parsed = parseFallbackTableForm(values, fallbackTable);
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
      noValidate
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <div className="frete-reserva-acoes">
        {syncUnavailableReason !== null ? (
          <p className="ajuda frete-sync-aviso">{syncUnavailableReason}</p>
        ) : (
          <p className="ajuda frete-sync-aviso">
            O prazo de produção das peças é somado automaticamente ao prazo abaixo.
          </p>
        )}
        <button
          type="button"
          className={classNames('btn btn-claro', isSyncing && 'girando')}
          disabled={isBusy || syncUnavailableReason !== null}
          onClick={handleSyncClick}
        >
          <Icon name="sync" /> {isSyncing ? 'Consultando Correios…' : 'Atualizar pelos Correios'}
        </button>
      </div>

      <div className="grade-2 frete-peso">
        <label className="campo">
          <span>
            Faixa de peso adicional <small>(a cada bloco extra)</small>
          </span>
          <span className="campo-sufixo">
            <input
              type="number"
              inputMode="numeric"
              min={MIN_FALLBACK_WEIGHT_STEP_GRAMS}
              max={MAX_FALLBACK_WEIGHT_STEP_GRAMS}
              value={values.weightStepGrams}
              onChange={(event) => {
                setValues((current) => ({ ...current, weightStepGrams: event.target.value }));
              }}
            />
            <em>gramas</em>
          </span>
        </label>

        <label className="campo">
          <span>Valor por faixa extra de peso</span>
          <span className="campo-prefixo">
            <em>R$</em>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={values.extraWeightStepReais}
              onChange={(event) => {
                setValues((current) => ({ ...current, extraWeightStepReais: event.target.value }));
              }}
            />
          </span>
        </label>
      </div>

      <div className="tabela-rolagem frete-tabela-regioes">
        <table className="tabela">
          <thead>
            <tr>
              <th>Região</th>
              <th>PAC base</th>
              <th>Prazo PAC</th>
              <th>SEDEX base</th>
              <th>Prazo SEDEX</th>
            </tr>
          </thead>
          <tbody>
            {fallbackTable.regions.map((rule) => (
              <FallbackRegionRow
                key={rule.region}
                rule={rule}
                values={values.regions[rule.region]}
                onFieldChange={(field, value) => {
                  updateRegion(rule.region, field, value);
                }}
              />
            ))}
          </tbody>
        </table>
      </div>

      {errorMessage !== null && (
        <p className="form-erro" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="config-pe">
        <button type="submit" className="btn btn-primario" disabled={isBusy}>
          {isSaving ? 'Salvando…' : 'Salvar tabela dos Correios'}
        </button>
      </div>
    </form>
  );
}

/** Own Correios table (PAC and SEDEX by region + extra weight step) used when Melhor Envio is off or fails. */
export function FallbackTableSection({
  fallbackTable,
  isFallbackInUse,
  isSyncing,
  syncUnavailableReason,
  onSave,
  onRequestSync,
}: FallbackTableSectionProps) {
  const [manualExpanded, setManualExpanded] = useState<boolean | null>(null);
  const contentId = useId();
  const isExpanded = manualExpanded ?? isFallbackInUse;

  return (
    <section className="painel">
      <header className={classNames('painel-topo', !isExpanded && 'frete-reserva-topo-fechado')}>
        <div>
          <h2 className="frete-reserva-titulo">
            Tabela própria dos Correios (PAC e SEDEX)
            <span className={isFallbackInUse ? 'chip chip-novo' : 'chip chip-expirado'}>
              {isFallbackInUse ? 'Em uso' : 'Plano B'}
            </span>
          </h2>
          <p className="ajuda">
            {isFallbackInUse
              ? 'Valores e prazos usados enquanto o Melhor Envio está desligado ou indisponível.'
              : 'Fica de reserva e entra em ação automaticamente se o Melhor Envio sair do ar ou for desligado.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-claro"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => {
            setManualExpanded(!isExpanded);
          }}
        >
          <Icon name={isExpanded ? 'arrowUp' : 'arrowDown'} />
          {isExpanded ? 'Recolher' : 'Ver e editar'}
        </button>
      </header>

      {isExpanded && (
        <div id={contentId} className="frete-reserva-corpo">
          <FallbackTableForm
            key={JSON.stringify(fallbackTable)}
            fallbackTable={fallbackTable}
            isSyncing={isSyncing}
            syncUnavailableReason={syncUnavailableReason}
            onSave={onSave}
            onRequestSync={onRequestSync}
          />
        </div>
      )}
    </section>
  );
}
