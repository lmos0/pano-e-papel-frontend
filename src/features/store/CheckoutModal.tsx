import { useId, useState, type MouseEvent } from 'react';
import type { CartLine } from '../../domain/cart';
import type { Product, ProductId } from '../../domain/catalog';
import { formatMoney, type Cents } from '../../domain/money';
import { orderPagePath } from '../customer/customerPaths';
import { CheckoutFormContent } from './CheckoutFormContent';
import type { AddressLookup, CheckoutResult, StoreGateway } from './ports';

interface CheckoutModalProps {
  readonly isOpen: boolean;
  readonly formKey: number;
  readonly lines: readonly CartLine[];
  readonly subtotal: Cents;
  readonly gateway: StoreGateway;
  readonly addressLookup?: AddressLookup | undefined;
  readonly findProduct: (productId: ProductId) => Product | undefined;
  readonly onOrderCreated: () => void;
  readonly onClose: () => void;
}

interface OrderConfirmationProps {
  readonly titleId: string;
  readonly result: CheckoutResult;
  readonly onClose: () => void;
}

function OrderConfirmation({ titleId, result, onClose }: OrderConfirmationProps) {
  return (
    <div className="checkout-corpo">
      <p className="card-cat">pedido recebido</p>
      <h2 id={titleId} className="pp-modal-nome">
        Pedido #{result.number} reservado
      </h2>
      <p className="pp-modal-desc">
        Suas peças estão reservadas por 30 minutos. Conclua o pagamento na AbacatePay para iniciar a produção.
      </p>
      <div className="checkout-resumo">
        <div className="sacola-linha">
          <span>Subtotal</span>
          <span>{formatMoney(result.subtotalCents)}</span>
        </div>
        <div className="sacola-linha">
          <span>Frete</span>
          <span>{formatMoney(result.shippingCents)}</span>
        </div>
        <div className="sacola-linha checkout-total">
          <span>Total</span>
          <strong>{formatMoney(result.totalCents)}</strong>
        </div>
      </div>
      <p className="sacola-nota">
        Também enviamos o link do pedido para o seu e-mail, para você acompanhar quando quiser.
      </p>
      <div className="pp-modal-acoes">
        <a className="btn btn-primario" href={result.checkoutUrl} target="_blank" rel="noopener noreferrer">
          Pagar na AbacatePay
        </a>
        <a className="btn btn-claro" href={orderPagePath(result.publicId, result.accessKey)}>
          Acompanhar meu pedido
        </a>
        <button type="button" className="btn-texto" onClick={onClose}>
          Voltar para a loja
        </button>
      </div>
    </div>
  );
}

export function CheckoutModal({
  isOpen,
  formKey,
  lines,
  subtotal,
  gateway,
  addressLookup,
  findProduct,
  onOrderCreated,
  onClose,
}: CheckoutModalProps) {
  const titleId = useId();
  const [createdOrder, setCreatedOrder] = useState<{
    readonly key: number;
    readonly result: CheckoutResult;
  } | null>(null);

  const activeOrder = createdOrder?.key === formKey ? createdOrder.result : null;

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div
      className="pp-modal"
      role="presentation"
      aria-hidden={!isOpen}
      inert={!isOpen}
      onClick={handleBackdropClick}
    >
      <div
        className="pp-modal-caixa checkout-caixa"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button type="button" className="pp-fechar" aria-label="Fechar" onClick={onClose}>
          ×
        </button>
        {isOpen &&
          (activeOrder !== null ? (
            <OrderConfirmation titleId={titleId} result={activeOrder} onClose={onClose} />
          ) : (
            <CheckoutFormContent
              key={formKey}
              titleId={titleId}
              lines={lines}
              subtotal={subtotal}
              gateway={gateway}
              addressLookup={addressLookup}
              findProduct={findProduct}
              onCreated={(result) => {
                setCreatedOrder({ key: formKey, result });
                onOrderCreated();
              }}
            />
          ))}
      </div>
    </div>
  );
}
