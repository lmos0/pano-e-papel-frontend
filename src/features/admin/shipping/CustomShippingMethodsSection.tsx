import { useState } from 'react';
import { formatMoney } from '../../../domain/money';
import {
  canAddCustomShippingMethod,
  formatCepRange,
  MAX_CUSTOM_SHIPPING_METHODS,
  type CustomShippingMethod,
} from '../../../domain/shippingConfig';
import { pluralize } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';

interface CustomShippingMethodsSectionProps {
  readonly methods: readonly CustomShippingMethod[];
  readonly onCreate: () => void;
  readonly onEdit: (method: CustomShippingMethod) => void;
  readonly onToggle: (method: CustomShippingMethod, enabled: boolean) => Promise<boolean>;
  readonly onRemove: (method: CustomShippingMethod) => void;
}

function formatMethodDays(days: number): string {
  if (days === 0) return 'Mesmo dia';
  return pluralize(days, 'dia útil', 'dias úteis');
}

function formatMethodPrice(method: CustomShippingMethod): string {
  return method.priceCents === 0 ? 'Grátis' : formatMoney(method.priceCents);
}

function formatCepSummary(method: CustomShippingMethod): string {
  if (method.cepRanges.length === 0) return 'Todo o Brasil';
  const [first, ...rest] = method.cepRanges;
  if (first === undefined) return 'Todo o Brasil';
  const base = formatCepRange(first);
  return rest.length === 0 ? base : `${base} (+${rest.length})`;
}

/** Lists owner-defined shipping methods (motoboy, local delivery, flat rate) with quick enable/edit/remove. */
export function CustomShippingMethodsSection({
  methods,
  onCreate,
  onEdit,
  onToggle,
  onRemove,
}: CustomShippingMethodsSectionProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const canAdd = canAddCustomShippingMethod(methods);

  async function handleToggle(method: CustomShippingMethod, enabled: boolean) {
    if (pendingId !== null) return;
    setPendingId(method.id);
    await onToggle(method, enabled);
    setPendingId(null);
  }

  return (
    <section className="painel painel-tabela">
      <header className="painel-topo">
        <div>
          <h2>Modalidades próprias de entrega</h2>
          <p className="ajuda">
            Opções com valor fixo, como motoboy na sua cidade ou frete promocional. Você pode limitar por
            faixas de CEP ou oferecer para o Brasil todo.
          </p>
        </div>
        <div className="frete-topo-acoes">
          {methods.length > 0 && (
            <span className="contagem-texto">
              {methods.length} de {MAX_CUSTOM_SHIPPING_METHODS}
            </span>
          )}
          <button type="button" className="btn btn-claro" disabled={!canAdd} onClick={onCreate}>
            <Icon name="plus" /> Nova modalidade
          </button>
        </div>
      </header>

      <div className="tabela-rolagem">
        <table className="tabela">
          <thead>
            <tr>
              <th>Modalidade</th>
              <th className="num">Valor</th>
              <th>Prazo</th>
              <th>Área atendida</th>
              <th>No checkout</th>
              <th>
                <span className="sr">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {methods.length === 0 && (
              <tr>
                <td colSpan={6} className="vazio">
                  Nenhuma modalidade própria cadastrada. Clique em “Nova modalidade” para criar uma opção como
                  motoboy ou entrega local.
                </td>
              </tr>
            )}
            {methods.map((method) => (
              <tr key={method.id} className={method.enabled ? undefined : 'inativo'}>
                <td>
                  <div className="cel-2">
                    <button
                      type="button"
                      className="link-forte"
                      onClick={() => {
                        onEdit(method);
                      }}
                    >
                      {method.name}
                    </button>
                    {method.description !== null && <small>{method.description}</small>}
                  </div>
                </td>
                <td className="num nowrap">{formatMethodPrice(method)}</td>
                <td className="nowrap">{formatMethodDays(method.carrierDays)}</td>
                <td className="nowrap">{formatCepSummary(method)}</td>
                <td>
                  <label className="switch frete-switch-tabela">
                    <input
                      type="checkbox"
                      checked={method.enabled}
                      disabled={pendingId === method.id}
                      aria-label={`Ativar ${method.name} no checkout`}
                      onChange={(event) => {
                        void handleToggle(method, event.target.checked);
                      }}
                    />
                    <span className="switch-trilho"></span>
                    <em>{method.enabled ? 'Ativa' : 'Pausada'}</em>
                  </label>
                </td>
                <td className="acoes">
                  <button
                    type="button"
                    className="btn-icone"
                    aria-label={`Editar ${method.name}`}
                    onClick={() => {
                      onEdit(method);
                    }}
                  >
                    <Icon name="pencil" />
                  </button>
                  <button
                    type="button"
                    className="btn-icone perigo"
                    aria-label={`Remover ${method.name}`}
                    onClick={() => {
                      onRemove(method);
                    }}
                  >
                    <Icon name="trash" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
