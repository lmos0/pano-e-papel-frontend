import type { StoreAvailability } from '../../../domain/storeSettings';
import { pluralize } from '../../../shared/text';
import { VIEW_CONFIG } from '../adminViews';

interface OverviewNoticesProps {
  readonly availability: StoreAvailability;
  readonly requestCount: number;
}

const AVAILABILITY_NOTICES = {
  open: null,
  paused: 'A loja está pausada.',
  full: 'A loja atingiu o limite de pedidos em aberto.',
} as const satisfies Record<StoreAvailability, string | null>;

/** What blocks sales or waits for the studio, above the numbers of the day. */
export function OverviewNotices({ availability, requestCount }: OverviewNoticesProps) {
  const availabilityNotice = AVAILABILITY_NOTICES[availability];
  return (
    <>
      {availabilityNotice !== null && (
        <p className="aviso aviso-pendente">
          <strong>{availabilityNotice}</strong> Os clientes veem o seu aviso e não conseguem finalizar
          compras.{' '}
          <a className="link" href={VIEW_CONFIG.settings.hash}>
            ver configurações
          </a>
        </p>
      )}
      {requestCount > 0 && (
        <p className="aviso aviso-pendente">
          <strong>
            {pluralize(requestCount, 'solicitação', 'solicitações')} de cancelamento ou devolução
          </strong>{' '}
          {requestCount === 1 ? 'espera' : 'esperam'} sua decisão.{' '}
          <a className="link" href={VIEW_CONFIG.orders.hash}>
            ver pedidos
          </a>
        </p>
      )}
    </>
  );
}
