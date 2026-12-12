import { useState, type SubmitEvent } from 'react';
import {
  DEFAULT_PAUSED_MESSAGE,
  MAX_OPEN_ORDERS_LIMIT,
  MAX_PAUSED_MESSAGE_LENGTH,
  MIN_OPEN_ORDERS_LIMIT,
  storeAvailability,
  type StoreSettings,
} from '../../../domain/storeSettings';
import { pluralize } from '../../../shared/text';

const DEFAULT_LIMIT = 15;

interface SettingsViewProps {
  readonly settings: StoreSettings;
  readonly openOrderCount: number;
  readonly onSave: (settings: StoreSettings) => void;
}

function parseLimit(input: string): number {
  const parsed = Number.parseInt(input, 10);
  if (Number.isNaN(parsed)) return DEFAULT_LIMIT;
  return Math.min(MAX_OPEN_ORDERS_LIMIT, Math.max(MIN_OPEN_ORDERS_LIMIT, parsed));
}

/** Capacity rules of the store (store_settings): order limit and pause, with the notice customers see. */
export function SettingsView({ settings, openOrderCount, onSave }: SettingsViewProps) {
  const [hasLimit, setHasLimit] = useState(settings.openOrdersLimit !== null);
  const [limit, setLimit] = useState(String(settings.openOrdersLimit ?? DEFAULT_LIMIT));
  const [isPaused, setIsPaused] = useState(settings.isPaused);
  const [pausedMessage, setPausedMessage] = useState(settings.pausedMessage);

  const draft: StoreSettings = {
    openOrdersLimit: hasLimit ? parseLimit(limit) : null,
    isPaused,
    pausedMessage: pausedMessage.trim() === '' ? DEFAULT_PAUSED_MESSAGE : pausedMessage.trim(),
  };
  const availability = storeAvailability(draft, openOrderCount);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(draft);
  }

  return (
    <form className="config" noValidate onSubmit={handleSubmit}>
      <section className="painel">
        <header className="painel-topo">
          <div>
            <h2>Limite de pedidos</h2>
            <p className="ajuda">
              Pedidos em aberto são os que aguardam pagamento, os pagos e os em produção. No limite, a loja
              mostra o aviso abaixo e não aceita novos pedidos.
            </p>
          </div>
          <span className="contagem-texto">
            agora: {pluralize(openOrderCount, 'pedido em aberto', 'pedidos em aberto')}
          </span>
        </header>
        <label className="switch">
          <input
            type="checkbox"
            checked={hasLimit}
            onChange={(event) => {
              setHasLimit(event.target.checked);
            }}
          />
          <span className="switch-trilho"></span>
          <em>Limitar pedidos em aberto</em>
        </label>
        <label className="campo campo-curto" hidden={!hasLimit}>
          <span>Máximo de pedidos em aberto</span>
          <span className="campo-sufixo">
            <input
              type="number"
              min={MIN_OPEN_ORDERS_LIMIT}
              max={MAX_OPEN_ORDERS_LIMIT}
              value={limit}
              onChange={(event) => {
                setLimit(event.target.value);
              }}
            />
            <em>pedidos</em>
          </span>
        </label>
      </section>

      <section className="painel">
        <header className="painel-topo">
          <div>
            <h2>Pausar a loja</h2>
            <p className="ajuda">
              Para férias ou agenda cheia: a vitrine continua no ar, mas ninguém consegue finalizar uma
              compra.
            </p>
          </div>
        </header>
        <label className="switch">
          <input
            type="checkbox"
            checked={isPaused}
            onChange={(event) => {
              setIsPaused(event.target.checked);
            }}
          />
          <span className="switch-trilho"></span>
          <em>Loja pausada para novos pedidos</em>
        </label>
        <label className="campo">
          <span>
            Aviso para os clientes <small>(aparece com a loja pausada ou lotada)</small>
          </span>
          <textarea
            rows={3}
            maxLength={MAX_PAUSED_MESSAGE_LENGTH}
            value={pausedMessage}
            onChange={(event) => {
              setPausedMessage(event.target.value);
            }}
          ></textarea>
        </label>
        <div className="previa-aviso" aria-live="polite">
          <p className="mao">como fica na loja:</p>
          {availability === 'open' ? (
            <p>A loja está aberta: nenhum aviso aparece.</p>
          ) : (
            <p className="aviso aviso-pendente">{draft.pausedMessage}</p>
          )}
        </div>
      </section>

      <div className="config-pe">
        <button type="submit" className="btn btn-primario">
          Salvar configurações
        </button>
      </div>
    </form>
  );
}
