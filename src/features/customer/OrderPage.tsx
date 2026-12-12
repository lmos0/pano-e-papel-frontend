import type { ReactNode } from 'react';
import { isOrderPublicId, type CustomerOrder, type OrderPublicId } from '../../domain/customerOrders';
import { formatLongDate } from '../../domain/dates';
import { CUSTOMER_COPY } from './customerCopy';
import { CustomerNotice } from './CustomerNotice';
import { CustomerPageShell } from './CustomerPageShell';
import { MY_ORDERS_PATH } from './customerPaths';
import { OrderItems } from './OrderItems';
import { OrderProgress } from './OrderProgress';
import { OrderRequestPanel } from './OrderRequestPanel';
import type {
  ClipboardWriter,
  CustomerServices,
  OrderRequestSubmission,
  OrderTrackingGateway,
} from './ports';
import { ShippingInfo } from './ShippingInfo';
import { useOrder } from './useOrder';

const UNTITLED_ORDER = 'Seu pedido';

interface OrderCardProps {
  readonly title: string;
  readonly children: ReactNode;
}

function OrderCard({ title, children }: OrderCardProps) {
  return (
    <article className="cliente-cartao">
      <span className="fita" aria-hidden="true"></span>
      <p className="card-cat">acompanhe seu pedido</p>
      <h1>{title}</h1>
      {children}
    </article>
  );
}

function OrderUnavailable() {
  return (
    <OrderCard title={UNTITLED_ORDER}>
      <CustomerNotice label="pedido indisponível" role="alert">
        <p>{CUSTOMER_COPY.orderUnavailable}</p>
        <a className="btn btn-primario cliente-aviso-acao" href={MY_ORDERS_PATH}>
          Ver meus pedidos
        </a>
      </CustomerNotice>
    </OrderCard>
  );
}

interface OrderDetailsProps {
  readonly order: CustomerOrder;
  readonly clipboard: ClipboardWriter;
  readonly sendRequest: (submission: OrderRequestSubmission) => Promise<void>;
}

function OrderDetails({ order, clipboard, sendRequest }: OrderDetailsProps) {
  return (
    <OrderCard title={`Pedido #${order.number}`}>
      <p className="cliente-sub">Feito em {formatLongDate(order.createdAt)}</p>
      <OrderProgress status={order.status} />
      <ShippingInfo order={order} clipboard={clipboard} />
      <OrderRequestPanel order={order} sendRequest={sendRequest} />
      <OrderItems order={order} />
    </OrderCard>
  );
}

interface TrackedOrderProps {
  readonly gateway: OrderTrackingGateway;
  readonly clipboard: ClipboardWriter;
  readonly publicId: OrderPublicId;
  readonly orderKey: string | null;
}

function TrackedOrder({ gateway, clipboard, publicId, orderKey }: TrackedOrderProps) {
  const { state, refresh, retry } = useOrder(gateway, publicId, orderKey);

  async function sendRequest(submission: OrderRequestSubmission): Promise<void> {
    await gateway.submitRequest(publicId, orderKey, submission);
    refresh();
  }

  if (state.status === 'loading') {
    return (
      <OrderCard title={UNTITLED_ORDER}>
        <p className="cliente-carregando" role="status">
          Carregando o pedido…
        </p>
      </OrderCard>
    );
  }
  if (state.status === 'unavailable') return <OrderUnavailable />;
  if (state.status === 'error') {
    return (
      <OrderCard title={UNTITLED_ORDER}>
        <CustomerNotice label="ops" role="alert">
          <p>{state.message}</p>
          <button type="button" className="btn btn-primario cliente-aviso-acao" onClick={retry}>
            {CUSTOMER_COPY.tryAgain}
          </button>
        </CustomerNotice>
      </OrderCard>
    );
  }
  return <OrderDetails order={state.order} clipboard={clipboard} sendRequest={sendRequest} />;
}

interface OrderPageProps {
  readonly services: CustomerServices;
  /** As it came in the address: it is checked here before anything is requested. */
  readonly publicId: string;
  readonly orderKey: string | null;
}

/** /pedido/:publicId?key=…: the link in the "pedido recebido" e-mail (RF-22). */
export function OrderPage({ services, publicId, orderKey }: OrderPageProps) {
  return (
    <CustomerPageShell>
      <OrderPageContent services={services} publicId={publicId} orderKey={orderKey} />
    </CustomerPageShell>
  );
}

function OrderPageContent({ services, publicId, orderKey }: OrderPageProps) {
  if (services.orders === undefined) {
    return (
      <OrderCard title={UNTITLED_ORDER}>
        <p>{CUSTOMER_COPY.demoMode}</p>
      </OrderCard>
    );
  }
  if (!isOrderPublicId(publicId)) return <OrderUnavailable />;

  return (
    <TrackedOrder
      gateway={services.orders}
      clipboard={services.clipboard}
      publicId={publicId}
      orderKey={orderKey === '' ? null : orderKey}
    />
  );
}
