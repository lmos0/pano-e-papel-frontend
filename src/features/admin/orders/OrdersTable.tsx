import type { AdminProduct } from '../../../domain/adminProduct';
import type { Order } from '../../../domain/orders';
import { OrderRow } from './OrderRow';

const COLUMN_COUNT = 7;

interface OrdersTableProps {
  readonly orders: readonly Order[];
  readonly now: Date;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly onOrderOpen: (orderId: string) => void;
}

export function OrdersTable({ orders, now, findProduct, onOrderOpen }: OrdersTableProps) {
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th>Pedido</th>
            <th>Cliente</th>
            <th>Data</th>
            <th>Itens</th>
            <th className="num">Total</th>
            <th>Status</th>
            <th>
              <span className="sr">Abrir</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 && (
            <tr>
              <td colSpan={COLUMN_COUNT} className="vazio">
                Nenhum pedido encontrado.
              </td>
            </tr>
          )}
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} now={now} findProduct={findProduct} onOpen={onOrderOpen} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
