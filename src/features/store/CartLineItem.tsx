import type { CartLine } from '../../domain/cart';
import type { Product } from '../../domain/catalog';
import { formatMoney, multiplyCents } from '../../domain/money';
import { Illustration } from '../../ui/illustrations/Illustration';

interface CartLineItemProps {
  readonly line: CartLine;
  readonly product: Product;
  readonly onQuantityChange: (lineKey: string, delta: number) => void;
  readonly onRemove: (lineKey: string) => void;
}

export function CartLineItem({ line, product, onQuantityChange, onRemove }: CartLineItemProps) {
  const hasPhoto = product.photoUrl !== undefined && product.photoUrl !== null && product.photoUrl !== '';

  return (
    <div className="sacola-item">
      <div className="sacola-thumb" style={{ '--tom': product.tone }}>
        {hasPhoto ? (
          <img src={product.photoUrl ?? ''} alt={product.name} className="sacola-foto" />
        ) : (
          <Illustration name={product.illustration} />
        )}
      </div>
      <div className="sacola-dados">
        <p className="sacola-nome">{product.name}</p>
        {line.note !== '' && <p className="sacola-pers">“{line.note}”</p>}
        <div className="qtd qtd-mini">
          <button
            type="button"
            aria-label={`Diminuir quantidade de ${product.name}`}
            onClick={() => {
              onQuantityChange(line.key, -1);
            }}
          >
            −
          </button>
          <span>{line.quantity}</span>
          <button
            type="button"
            aria-label={`Aumentar quantidade de ${product.name}`}
            onClick={() => {
              onQuantityChange(line.key, 1);
            }}
          >
            +
          </button>
        </div>
      </div>
      <div className="sacola-dir">
        <p className="sacola-preco">{formatMoney(multiplyCents(product.priceCents, line.quantity))}</p>
        <button
          type="button"
          className="btn-texto"
          onClick={() => {
            onRemove(line.key);
          }}
        >
          Remover
        </button>
      </div>
    </div>
  );
}
