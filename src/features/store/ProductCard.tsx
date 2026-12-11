import { isCustomizable, type Product } from '../../domain/catalog';
import { formatMoney } from '../../domain/money';
import { Illustration } from '../../ui/illustrations/Illustration';
import { STORE_COPY } from './storeCopy';

interface ProductCardProps {
  readonly product: Product;
  readonly categoryName: string;
  readonly onOpen: (product: Product) => void;
  readonly onAddRequest: (product: Product) => void;
}

export function ProductCard({ product, categoryName, onOpen, onAddRequest }: ProductCardProps) {
  const actionLabel = isCustomizable(product) ? STORE_COPY.customize : STORE_COPY.addToCart;
  return (
    <article className="card card--etiqueta" style={{ '--tom': product.tone }}>
      <button
        type="button"
        className="card-media"
        aria-label={`Ver detalhes: ${product.name}`}
        onClick={() => {
          onOpen(product);
        }}
      >
        <Illustration name={product.illustration} />
        {product.badge !== null && <span className="card-selo">{product.badge}</span>}
      </button>
      <div className="card-info">
        <p className="card-cat">{categoryName}</p>
        <h3 className="card-nome">
          <button
            type="button"
            onClick={() => {
              onOpen(product);
            }}
          >
            {product.name}
          </button>
        </h3>
        <p className="card-preco">{formatMoney(product.priceCents)}</p>
      </div>
      <button
        type="button"
        className="card-add"
        aria-label={`${actionLabel}: ${product.name}`}
        onClick={() => {
          onAddRequest(product);
        }}
      >
        <span>{actionLabel}</span>
      </button>
    </article>
  );
}
