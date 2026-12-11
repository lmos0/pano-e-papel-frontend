import { useState } from 'react';
import type { AdminProduct } from '../../../domain/adminProduct';
import {
  countByStatus,
  filterOrders,
  ORDER_STATUSES,
  type Order,
  type OrderStatusFilter,
} from '../../../domain/orders';
import { Icon } from '../../../ui/icons/Icon';
import { ORDER_FILTER_LABELS } from '../statusLabels';
import { OrdersTable } from './OrdersTable';

const ORDER_FILTERS: readonly OrderStatusFilter[] = ['all', ...ORDER_STATUSES];

interface OrdersViewProps {
  readonly orders: readonly Order[];
  readonly now: Date;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly onOrderOpen: (orderId: string) => void;
}

export function OrdersView({ orders, now, findProduct, onOrderOpen }: OrdersViewProps) {
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('all');
  const [query, setQuery] = useState('');

  return (
    <>
      <div className="barra">
        <div className="abas" role="group" aria-label="Filtrar por status">
          {ORDER_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className="aba"
              aria-pressed={statusFilter === filter}
              onClick={() => {
                setStatusFilter(filter);
              }}
            >
              {ORDER_FILTER_LABELS[filter]} <span>{countByStatus(orders, filter)}</span>
            </button>
          ))}
        </div>
        <label className="busca">
          <Icon name="search" />
          <span className="sr">Buscar pedidos</span>
          <input
            type="search"
            placeholder="Buscar por nº, cliente ou cidade"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </label>
      </div>
      <section className="painel painel-tabela">
        <OrdersTable
          orders={filterOrders(orders, statusFilter, query)}
          now={now}
          findProduct={findProduct}
          onOrderOpen={onOrderOpen}
        />
      </section>
    </>
  );
}
