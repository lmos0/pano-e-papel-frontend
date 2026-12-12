import type { MessageFilter, MessageStatus } from '../../domain/messages';
import type {
  OrderEventSource,
  OrderRequestKind,
  OrderRequestStatus,
  OrderStatus,
  OrderStatusFilter,
} from '../../domain/orders';

interface StatusPresentation {
  readonly label: string;
  /** CSS class suffix from the stylesheet (chip-novo, chip-msg-nova…). */
  readonly chipClass: string;
}

/** "Novo" is a paid order the studio has not started yet (RF-39 and the panel metrics). */
export const ORDER_STATUS_PRESENTATION = {
  pendingPayment: { label: 'Aguardando pagamento', chipClass: 'chip-pagamento' },
  paid: { label: 'Novo', chipClass: 'chip-novo' },
  inProduction: { label: 'Em produção', chipClass: 'chip-producao' },
  shipped: { label: 'Enviado', chipClass: 'chip-enviado' },
  delivered: { label: 'Entregue', chipClass: 'chip-entregue' },
  expired: { label: 'Expirado', chipClass: 'chip-expirado' },
  cancelled: { label: 'Cancelado', chipClass: 'chip-cancelado' },
  returned: { label: 'Devolvido', chipClass: 'chip-devolvido' },
} as const satisfies Record<OrderStatus, StatusPresentation>;

export const ORDER_FILTER_LABELS = {
  all: 'Todos',
  paid: 'Novo',
  inProduction: 'Em produção',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
  returned: 'Devolvido',
} as const satisfies Record<OrderStatusFilter, string>;

/** How each step reads in the order history. */
export const ORDER_EVENT_LABELS = {
  pendingPayment: 'Pedido criado, aguardando pagamento',
  paid: 'Pagamento confirmado',
  inProduction: 'Produção iniciada',
  shipped: 'Pedido enviado',
  delivered: 'Pedido entregue',
  expired: 'Expirou sem pagamento',
  cancelled: 'Pedido cancelado',
  returned: 'Devolução concluída',
} as const satisfies Record<OrderStatus, string>;

export const ORDER_EVENT_SOURCE_LABELS = {
  checkout: 'checkout da loja',
  payment: 'AbacatePay',
  expiration: 'automático',
  admin: 'painel',
} as const satisfies Record<OrderEventSource, string>;

interface RequestKindPresentation {
  readonly noun: string;
  readonly title: string;
  readonly approveLabel: string;
  readonly approvedNotice: string;
}

export const REQUEST_KIND_LABELS = {
  cancel: {
    noun: 'cancelamento',
    title: 'Pedido de cancelamento',
    approveLabel: 'Aprovar cancelamento',
    approvedNotice: 'Cancelamento aprovado',
  },
  return: {
    noun: 'devolução',
    title: 'Pedido de devolução',
    approveLabel: 'Aprovar devolução',
    approvedNotice: 'Devolução aprovada',
  },
} as const satisfies Record<OrderRequestKind, RequestKindPresentation>;

export const REQUEST_STATUS_LABELS = {
  requested: 'aguardando sua decisão',
  approved: 'aprovado',
  rejected: 'recusado',
} as const satisfies Record<OrderRequestStatus, string>;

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
