import type { AdminProduct } from '../../../domain/adminProduct';
import { formatRelativeDateTime } from '../../../domain/dates';
import { formatMoney } from '../../../domain/money';
import { itemTotal, orderSubtotal, orderTotal, type Order } from '../../../domain/orders';
import { Icon } from '../../../ui/icons/Icon';
import { DrawerHeader } from '../common/DrawerHeader';
import { OrderStatusChip } from '../common/OrderStatusChip';
import { ProductThumb } from '../common/ProductThumb';
import { OrderProgress } from './OrderProgress';
import { OrderStatusForm, type OrderStatusUpdate } from './OrderStatusForm';

interface OrderDrawerContentProps {
  readonly order: Order;
  readonly now: Date;
  readonly titleId: string;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly onClose: () => void;
  readonly onStatusSubmit: (order: Order, update: OrderStatusUpdate) => void;
  readonly onNotice: (message: string) => void;
}

export function OrderDrawerContent({
  order,
  now,
  titleId,
  findProduct,
  onClose,
  onStatusSubmit,
  onNotice,
}: OrderDrawerContentProps) {
  return (
    <>
      <DrawerHeader eyebrow="pedido" title={order.id} titleId={titleId} onClose={onClose}>
        <p className="gaveta-meta">
          {formatRelativeDateTime(order.date, now)} · <OrderStatusChip status={order.status} />
        </p>
      </DrawerHeader>
      <div className="gaveta-corpo">
        <section className="bloco">
          <h3>Itens</h3>
          <ul className="itens">
            {order.items.map((item) => (
              <li key={`${item.productId}|${item.note}`}>
                <ProductThumb product={findProduct(item.productId)} />
                <div>
                  <p className="item-nome">{item.name}</p>
                  {item.note !== '' && (
                    <p className="nota">
                      <span>Personalização</span>
                      <span className="mao">{item.note}</span>
                    </p>
                  )}
                  <small>
                    {item.quantity} × {formatMoney(item.unitPriceCents)}
                  </small>
                </div>
                <strong>{formatMoney(itemTotal(item))}</strong>
              </li>
            ))}
          </ul>
          <dl className="resumo">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(orderSubtotal(order))}</dd>
            </div>
            <div>
              <dt>Frete · {order.shippingMethod}</dt>
              <dd>{order.shippingCents > 0 ? formatMoney(order.shippingCents) : 'grátis'}</dd>
            </div>
            <div className="resumo-total">
              <dt>Total</dt>
              <dd>{formatMoney(orderTotal(order))}</dd>
            </div>
          </dl>
        </section>

        {order.customerNote !== '' && (
          <section className="bloco recado">
            <h3>Recado da cliente</h3>
            <p className="mao">{order.customerNote}</p>
          </section>
        )}

        <section className="bloco">
          <h3>Cliente e entrega</h3>
          <dl className="dados">
            <div>
              <dt>Nome</dt>
              <dd>{order.customerName}</dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>{order.email}</dd>
            </div>
            <div>
              <dt>Telefone</dt>
              <dd>{order.phone}</dd>
            </div>
            <div>
              <dt>Pagamento</dt>
              <dd>{order.paymentMethod}</dd>
            </div>
            <div className="dados-largo">
              <dt>Endereço</dt>
              <dd>
                {order.address}
                <br />
                {order.city}
                {order.postalCode !== '' && ` · CEP ${order.postalCode}`}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bloco">
          <h3>Andamento</h3>
          <OrderProgress status={order.status} />
          <OrderStatusForm
            key={`${order.status}|${order.trackingCode ?? ''}`}
            order={order}
            onSubmit={(update) => {
              onStatusSubmit(order, update);
            }}
          />
        </section>
      </div>
      <footer className="gaveta-pe">
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            onNotice('Protótipo: abriria a versão para impressão do pedido.');
          }}
        >
          <Icon name="print" /> Imprimir
        </button>
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            onNotice(`Protótipo: abriria uma conversa no WhatsApp com ${order.customerName}.`);
          }}
        >
          <Icon name="whatsapp" /> Chamar no WhatsApp
        </button>
      </footer>
    </>
  );
}
