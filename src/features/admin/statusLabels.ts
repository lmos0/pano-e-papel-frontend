import type { MessageFilter, MessageStatus } from '../../domain/messages';
import type { OrderStatus, OrderStatusFilter } from '../../domain/orders';

interface StatusPresentation {
  readonly label: string;
  /** CSS class suffix from the stylesheet (chip-novo, chip-msg-nova…). */
  readonly chipClass: string;
}

export const ORDER_STATUS_PRESENTATION = {
  new: { label: 'Novo', chipClass: 'chip-novo' },
  inProduction: { label: 'Em produção', chipClass: 'chip-producao' },
  shipped: { label: 'Enviado', chipClass: 'chip-enviado' },
  delivered: { label: 'Entregue', chipClass: 'chip-entregue' },
  cancelled: { label: 'Cancelado', chipClass: 'chip-cancelado' },
} as const satisfies Record<OrderStatus, StatusPresentation>;

export const ORDER_FILTER_LABELS = {
  all: 'Todos',
  new: 'Novo',
  inProduction: 'Em produção',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
} as const satisfies Record<OrderStatusFilter, string>;

export const MESSAGE_STATUS_PRESENTATION = {
  new: { label: 'Nova', chipClass: 'chip-msg-nova' },
  answered: { label: 'Respondida', chipClass: 'chip-msg-respondida' },
  archived: { label: 'Arquivada', chipClass: 'chip-msg-arquivada' },
} as const satisfies Record<MessageStatus, StatusPresentation>;

export const MESSAGE_FILTER_LABELS = {
  all: 'Todas',
  unread: 'Não lidas',
  answered: 'Respondidas',
  archived: 'Arquivadas',
} as const satisfies Record<MessageFilter, string>;
