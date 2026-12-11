import { useState, type SubmitEvent } from 'react';
import type { AdminProduct } from '../../../domain/adminProduct';
import { CATEGORY_IDS, type Category } from '../../../domain/catalog';
import { formatMoney } from '../../../domain/money';
import {
  MAX_ADJUSTMENT_PERCENT,
  previewPriceAdjustment,
  type AdjustmentDirection,
  type AdjustmentScope,
  type PriceChange,
} from '../../../domain/priceAdjustment';

const DEFAULT_PERCENT = '10';

interface PriceAdjustmentDialogProps {
  readonly products: readonly AdminProduct[];
  readonly categories: readonly Category[];
  readonly titleId: string;
  readonly onCancel: () => void;
  readonly onApply: (changes: readonly PriceChange[]) => void;
}

function isScope(value: string): value is AdjustmentScope {
  return value === 'all' || CATEGORY_IDS.some((categoryId) => categoryId === value);
}

function isDirection(value: string): value is AdjustmentDirection {
  return value === 'increase' || value === 'decrease';
}

function changeClassName(change: PriceChange): string {
  if (change.newCents > change.currentCents) return 'num sobe';
  if (change.newCents < change.currentCents) return 'num desce';
  return 'num';
}

export function PriceAdjustmentDialog({
  products,
  categories,
  titleId,
  onCancel,
  onApply,
}: PriceAdjustmentDialogProps) {
  const [scope, setScope] = useState<AdjustmentScope>('all');
  const [direction, setDirection] = useState<AdjustmentDirection>('increase');
  const [percent, setPercent] = useState(DEFAULT_PERCENT);
  const [shouldRoundToNinety, setShouldRoundToNinety] = useState(true);

  const changes = previewPriceAdjustment(products, {
    scope,
    direction,
    percent: Number.parseFloat(percent),
    shouldRoundToNinety,
  });

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(changes);
  }

  return (
    <form onSubmit={handleSubmit}>
      <p className="mao gaveta-sobre">preços</p>
      <h2 id={titleId}>Reajustar vários preços</h2>
      <p className="ajuda">
        Aumente ou dê desconto em vários produtos de uma vez. Confira a prévia antes de aplicar.
      </p>
      <div className="grade-2">
        <label className="campo">
          <span>Aplicar em</span>
          <select
            name="scope"
            value={scope}
            onChange={(event) => {
              if (isScope(event.target.value)) setScope(event.target.value);
            }}
          >
            <option value="all">Todos os produtos</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Tipo</span>
          <select
            name="direction"
            value={direction}
            onChange={(event) => {
              if (isDirection(event.target.value)) setDirection(event.target.value);
            }}
          >
            <option value="increase">Aumentar</option>
            <option value="decrease">Diminuir</option>
          </select>
        </label>
        <label className="campo">
          <span>Percentual</span>
          <span className="campo-sufixo">
            <input
              type="number"
              name="percent"
              min="0"
              max={MAX_ADJUSTMENT_PERCENT}
              step="1"
              value={percent}
              onChange={(event) => {
                setPercent(event.target.value);
              }}
            />
            <em>%</em>
          </span>
        </label>
        <label className="check check-campo">
          <input
            type="checkbox"
            name="roundToNinety"
            checked={shouldRoundToNinety}
            onChange={(event) => {
              setShouldRoundToNinety(event.target.checked);
            }}
          />
          <span>Arredondar para ,90</span>
        </label>
      </div>
      <div className="previa">
        {changes.length === 0 ? (
          <p className="vazio">Nenhum produto nessa categoria.</p>
        ) : (
          <table className="tabela tabela-mini">
            <thead>
              <tr>
                <th>Produto</th>
                <th className="num">Atual</th>
                <th className="num">Novo</th>
              </tr>
            </thead>
            <tbody>
              {changes.map((change) => (
                <tr key={change.productId}>
                  <td>{change.name}</td>
                  <td className="num">{formatMoney(change.currentCents)}</td>
                  <td className={changeClassName(change)}>{formatMoney(change.newCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="modal-acoes">
        <button type="button" className="btn btn-claro" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario">
          Aplicar reajuste
        </button>
      </div>
    </form>
  );
}
