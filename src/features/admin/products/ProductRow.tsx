import type { AdminProduct } from '../../../domain/adminProduct';
import { formatMoney, type Cents } from '../../../domain/money';
import { pluralize } from '../../../shared/text';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import { ProductThumb } from '../common/ProductThumb';
import { PriceInput } from './PriceInput';

interface ProductRowProps {
  readonly product: AdminProduct;
  readonly categoryName: string;
  readonly onEdit: (product: AdminProduct) => void;
  readonly onRemove: (product: AdminProduct) => void;
  readonly onPriceCommit: (product: AdminProduct, priceCents: Cents | null) => boolean;
  readonly onVisibilityChange: (product: AdminProduct, isActive: boolean) => void;
}

function productDetails(product: AdminProduct): string {
  const photos = product.photos.length > 0 ? pluralize(product.photos.length, 'foto', 'fotos') : 'sem fotos';
  const stock = product.stockUnits === 0 ? 'esgotado' : `${product.stockUnits} em estoque`;
  const customizable = product.customFields.length === 0 ? null : 'personalizável';
  return [stock, photos, customizable, product.badge].filter((part) => part !== null).join(' · ');
}

export function ProductRow({
  product,
  categoryName,
  onEdit,
  onRemove,
  onPriceCommit,
  onVisibilityChange,
}: ProductRowProps) {
  return (
    <tr className={classNames(!product.isActive && 'inativo')}>
      <td>
        <div className="prod-cel">
          <ProductThumb product={product} />
          <div>
            <button
              type="button"
              className="link-forte"
              onClick={() => {
                onEdit(product);
              }}
            >
              {product.name}
            </button>
            <small>{productDetails(product)}</small>
          </div>
        </div>
      </td>
      <td>{categoryName}</td>
      <td>
        <PriceInput
          priceCents={product.priceCents}
          productName={product.name}
          onCommit={(priceCents) => onPriceCommit(product, priceCents)}
        />
        {product.promoPriceCents !== null && (
          <small className="promo">promo {formatMoney(product.promoPriceCents)}</small>
        )}
      </td>
      <td className="nowrap">{product.productionDays} dias úteis</td>
      <td>
        <label className="switch">
          <input
            type="checkbox"
            checked={product.isActive}
            aria-label={`Mostrar ${product.name} na loja`}
            onChange={(event) => {
              onVisibilityChange(product, event.target.checked);
            }}
          />
          <span className="switch-trilho"></span>
          <em>{product.isActive ? 'Visível' : 'Oculto'}</em>
        </label>
      </td>
      <td className="acoes">
        <button
          type="button"
          className="btn-icone"
          aria-label={`Editar ${product.name}`}
          onClick={() => {
            onEdit(product);
          }}
        >
          <Icon name="pencil" />
        </button>
        <button
          type="button"
          className="btn-icone perigo"
          aria-label={`Remover ${product.name}`}
          onClick={() => {
            onRemove(product);
          }}
        >
          <Icon name="trash" />
        </button>
      </td>
    </tr>
  );
}
