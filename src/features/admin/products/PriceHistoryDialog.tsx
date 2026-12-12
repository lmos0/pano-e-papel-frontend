import { formatRelativeDateTime } from '../../../domain/dates';
import { findCategoryName, type Category } from '../../../domain/catalog';
import { formatMoney } from '../../../domain/money';
import { signedPercent, type PriceAdjustmentRecord } from '../../../domain/priceAdjustment';
import { pluralize } from '../../../shared/text';

interface PriceHistoryDialogProps {
  readonly adjustments: readonly PriceAdjustmentRecord[];
  readonly categories: readonly Category[];
  readonly now: Date;
  readonly titleId: string;
  readonly onClose: () => void;
}

const PERCENT_FORMATTER = new Intl.NumberFormat('pt-BR', { signDisplay: 'always', maximumFractionDigits: 2 });

function scopeName(record: PriceAdjustmentRecord, categories: readonly Category[]): string {
  if (record.scope === 'all') return 'todos os produtos';
  const name = findCategoryName(categories, record.scope);
  return name === '' ? 'categoria removida' : name;
}

/** Every mass price adjustment with the old and new price of each product (RF-53). */
export function PriceHistoryDialog({
  adjustments,
  categories,
  now,
  titleId,
  onClose,
}: PriceHistoryDialogProps) {
  return (
    <div>
      <p className="mao gaveta-sobre">preços</p>
      <h2 id={titleId}>Histórico de reajustes</h2>
      <p className="ajuda">Pedidos já feitos guardam o preço da compra e não mudam com os reajustes.</p>
      {adjustments.length === 0 ? (
        <p className="vazio">Nenhum reajuste em massa até agora.</p>
      ) : (
        <ul className="historico-precos">
          {adjustments.map((record) => (
            <li key={record.id}>
              <details>
                <summary>
                  <strong>{PERCENT_FORMATTER.format(signedPercent(record))}%</strong> em{' '}
                  {scopeName(record, categories)}
                  <small>
                    {formatRelativeDateTime(record.appliedAt, now)} ·{' '}
                    {pluralize(record.changes.length, 'produto', 'produtos')}
                    {record.shouldRoundToNinety ? ' · arredondado para ,90' : ''}
                  </small>
                  {record.note !== '' && <span className="mao">“{record.note}”</span>}
                </summary>
                <table className="tabela tabela-mini">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th className="num">Antes</th>
                      <th className="num">Depois</th>
                    </tr>
                  </thead>
                  <tbody>
                    {record.changes.map((change) => (
                      <tr key={change.productId}>
                        <td>{change.name}</td>
                        <td className="num">{formatMoney(change.currentCents)}</td>
                        <td className="num">{formatMoney(change.newCents)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </li>
          ))}
        </ul>
      )}
      <div className="modal-acoes">
        <button type="button" className="btn btn-claro" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
  );
}
