import { useEffect, useRef } from 'react';
import type { CartLine } from '../../domain/cart';
import type { Product, ProductId } from '../../domain/catalog';
import { formatMoney, type Cents } from '../../domain/money';
import { Illustration } from '../../ui/illustrations/Illustration';
import { CartLineItem } from './CartLineItem';
import { STORE_COPY } from './storeCopy';

interface CartDrawerProps {
  readonly isOpen: boolean;
  readonly lines: readonly CartLine[];
  readonly subtotal: Cents;
  readonly isStoreAcceptingOrders?: boolean;
  readonly pausedMessage?: string;
  readonly findProduct: (productId: ProductId) => Product | undefined;
  readonly onClose: () => void;
  readonly onQuantityChange: (lineKey: string, delta: number) => void;
  readonly onRemove: (lineKey: string) => void;
  readonly onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  lines,
  subtotal,
  isStoreAcceptingOrders = true,
  pausedMessage = '',
  findProduct,
  onClose,
  onQuantityChange,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isOpen) drawerRef.current?.focus();
  }, [isOpen]);

  return (
    <aside
      ref={drawerRef}
      className="sacola"
      aria-label={STORE_COPY.cartTitle}
      aria-hidden={!isOpen}
      inert={!isOpen}
      tabIndex={-1}
    >
      <header className="sacola-topo">
        <h2>{STORE_COPY.cartTitle}</h2>
        <button type="button" className="pp-fechar" aria-label="Fechar" onClick={onClose}>
          ×
        </button>
      </header>
      <div className="sacola-itens">
        {lines.length === 0 && (
          <div className="sacola-vazia">
            <Illustration name="flor" />
            <p>{STORE_COPY.emptyCart}</p>
          </div>
        )}
        {lines.map((line) => {
          const product = findProduct(line.productId);
          if (product === undefined) return null;
          return (
            <CartLineItem
              key={line.key}
              line={line}
              product={product}
              onQuantityChange={onQuantityChange}
              onRemove={onRemove}
            />
          );
        })}
      </div>
      <footer className="sacola-rodape">
        <div className="sacola-linha">
          <span>Subtotal</span>
          <strong>{formatMoney(subtotal)}</strong>
        </div>
        {!isStoreAcceptingOrders && pausedMessage !== '' ? (
          <p className="sacola-aviso" role="status">
            {pausedMessage}
          </p>
        ) : (
          <p className="sacola-nota">
            Frete e prazo calculados no checkout. Peças personalizadas entram em produção após a confirmação
            do pedido.
          </p>
        )}
        <button
          type="button"
          className="btn btn-primario btn-bloco"
          disabled={lines.length === 0 || !isStoreAcceptingOrders}
          onClick={onCheckout}
        >
          {STORE_COPY.checkout}
        </button>
        <button type="button" className="btn-texto" onClick={onClose}>
          Continuar comprando
        </button>
      </footer>
    </aside>
  );
}
