import type { AdminProduct } from '../../../domain/adminProduct';
import { formatMonthName, formatWeekdayDate, greetingFor } from '../../../domain/dates';
import { filterMessages, unreadCount } from '../../../domain/messages';
import { formatMoney } from '../../../domain/money';
import {
  countOpenRequests,
  monthlySales,
  piecesInProduction,
  productionQueue,
  sortMostRecentFirst,
} from '../../../domain/orders';
import { countOpenOrders, storeAvailability } from '../../../domain/storeSettings';
import { pluralize } from '../../../shared/text';
import type { AdminData } from '../adminData';
import { VIEW_CONFIG } from '../adminViews';
import { OrdersTable } from '../orders/OrdersTable';
import { OverviewNotices } from './OverviewNotices';
import { ProductionQueue } from './ProductionQueue';
import { RecentMessages } from './RecentMessages';
import { StatCard } from './StatCard';

const RECENT_MESSAGE_COUNT = 4;
const RECENT_ORDER_COUNT = 5;

interface OverviewViewProps {
  readonly data: AdminData;
  readonly now: Date;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
  readonly onOrderOpen: (orderId: string) => void;
  readonly onMessageOpen: (messageId: string) => void;
}

export function OverviewView({ data, now, findProduct, onOrderOpen, onMessageOpen }: OverviewViewProps) {
  const newOrderCount = data.orders.filter((order) => order.status === 'paid').length;
  const inProductionCount = data.orders.filter((order) => order.status === 'inProduction').length;
  const pieceCount = piecesInProduction(data.orders);
  const requestCount = countOpenRequests(data.orders);
  const availability = storeAvailability(data.settings, countOpenOrders(data.orders));
  const queue = productionQueue(data.orders);
  const sales = monthlySales(data.orders, now);
  const recentMessages = filterMessages(data.messages, 'all').slice(0, RECENT_MESSAGE_COUNT);
  const recentOrders = sortMostRecentFirst(data.orders).slice(0, RECENT_ORDER_COUNT);

  return (
    <>
      <section className="ola">
        <p className="mao">{greetingFor(now)}, ateliê ✿</p>
        <p className="ola-data">{formatWeekdayDate(now)}</p>
      </section>

      <OverviewNotices availability={availability} requestCount={requestCount} />

      <div className="stats">
        <StatCard
          label="Pedidos novos"
          value={newOrderCount}
          hint="pagos, aguardando produção"
          href={VIEW_CONFIG.orders.hash}
          isHighlighted
        />
        <StatCard
          label="Em produção"
          value={inProductionCount}
          hint={`${pluralize(pieceCount, 'peça', 'peças')} na mesa`}
          href={VIEW_CONFIG.orders.hash}
        />
        <StatCard
          label={`Vendas em ${formatMonthName(sales.referenceDate)}`}
          value={formatMoney(sales.subtotalCents)}
          hint={`${pluralize(sales.orderCount, 'pedido', 'pedidos')}, sem frete`}
          href={VIEW_CONFIG.orders.hash}
        />
        <StatCard
          label="Mensagens"
          value={unreadCount(data.messages)}
          hint="não lidas"
          href={VIEW_CONFIG.messages.hash}
        />
      </div>

      <div className="duas-col">
        <section className="painel">
          <header className="painel-topo">
            <div>
              <h2>Para produzir</h2>
              <p className="ajuda">Peças de pedidos novos e em produção, do mais antigo ao mais recente.</p>
            </div>
            <a className="link" href={VIEW_CONFIG.orders.hash}>
              ver pedidos
            </a>
          </header>
          <ProductionQueue queue={queue} findProduct={findProduct} onOrderOpen={onOrderOpen} />
        </section>

        <section className="painel">
          <header className="painel-topo">
            <div>
              <h2>Mensagens recentes</h2>
              <p className="ajuda">Enviadas pelo formulário de encomenda do site.</p>
            </div>
            <a className="link" href={VIEW_CONFIG.messages.hash}>
              ver todas
            </a>
          </header>
          <RecentMessages messages={recentMessages} now={now} onMessageOpen={onMessageOpen} />
        </section>
      </div>

      <section className="painel painel-tabela">
        <header className="painel-topo">
          <h2>Pedidos recentes</h2>
          <a className="link" href={VIEW_CONFIG.orders.hash}>
            ver todos
          </a>
        </header>
        <OrdersTable orders={recentOrders} now={now} findProduct={findProduct} onOrderOpen={onOrderOpen} />
      </section>
    </>
  );
}
