import { useState } from 'react';
import type { CustomerOrder } from '../../domain/customerOrders';
import { formatLongDate } from '../../domain/dates';
import { formatMoney } from '../../domain/money';
import { userErrorMessage } from '../../shared/errors';
import { CUSTOMER_COPY, ORDER_STATUS_COPY } from './customerCopy';
import { orderPagePath, STORE_HOME_PATH } from './customerPaths';

function OrderListItem({ order }: { readonly order: CustomerOrder }) {
  return (
    <li>
      <a className="cliente-pedido" href={orderPagePath(order.publicId, null)}>
        <span className="cliente-pedido-numero">Pedido #{order.number}</span>
        <span className="cliente-pedido-data">{formatLongDate(order.createdAt)}</span>
        <span className="cliente-pedido-status">{ORDER_STATUS_COPY[order.status].label}</span>
        <strong className="cliente-pedido-total">{formatMoney(order.totalCents)}</strong>
      </a>
    </li>
  );
}

function EmptyOrders() {
  return (
    <div className="cliente-vazio">
      <p>Ainda não há pedidos feitos com este e-mail.</p>
      <a className="btn btn-primario" href={STORE_HOME_PATH}>
        Conhecer a loja
      </a>
    </div>
  );
}

interface CustomerOrderListProps {
  readonly orders: readonly CustomerOrder[];
  readonly onSignOut: () => Promise<void>;
}

export function CustomerOrderList({ orders, onSignOut }: CustomerOrderListProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  function handleSignOut() {
    setIsSigningOut(true);
    setSignOutError(null);
    onSignOut().catch((error: unknown) => {
      setSignOutError(userErrorMessage(error, CUSTOMER_COPY.signOutFailed));
      setIsSigningOut(false);
    });
  }

  return (
    <>
      {orders.length === 0 ? (
        <EmptyOrders />
      ) : (
        <ul className="cliente-lista">
          {orders.map((order) => (
            <OrderListItem key={order.publicId} order={order} />
          ))}
        </ul>
      )}
      <div className="cliente-sair">
        <button type="button" className="btn btn-claro" disabled={isSigningOut} onClick={handleSignOut}>
          {isSigningOut ? 'Saindo…' : 'Sair'}
        </button>
        {signOutError !== null && (
          <p className="campo-erro" role="alert">
            {signOutError}
          </p>
        )}
      </div>
    </>
  );
}
