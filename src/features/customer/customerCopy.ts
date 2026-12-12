import type { OrderRequestKind, OrderRequestStatus, OrderStatus } from '../../domain/orders';

interface StatusCopy {
  /** Short label for lists and the timeline. */
  readonly label: string;
  /** Shown instead of the timeline for states outside paid → in production → shipped → delivered. */
  readonly notice: string | null;
}

export const ORDER_STATUS_COPY = {
  pendingPayment: {
    label: 'Aguardando pagamento',
    notice:
      'Ainda não recebemos o pagamento. Se ele não for concluído em 30 minutos, o pedido expira e as peças voltam para a loja.',
  },
  paid: { label: 'Pago', notice: null },
  inProduction: { label: 'Em produção', notice: null },
  shipped: { label: 'Enviado', notice: null },
  delivered: { label: 'Entregue', notice: null },
  expired: {
    label: 'Expirado',
    notice:
      'O pagamento não foi concluído em 30 minutos e o pedido expirou. Se ainda quiser as peças, é só fazer um novo pedido na loja.',
  },
  cancelled: {
    label: 'Cancelado',
    notice: 'Este pedido foi cancelado. Se houver estorno, ele segue pelo mesmo meio do pagamento.',
  },
  returned: {
    label: 'Devolvido',
    notice: 'A devolução deste pedido foi concluída.',
  },
} as const satisfies Record<OrderStatus, StatusCopy>;

interface RequestKindCopy {
  readonly action: string;
  readonly title: string;
  readonly hint: string;
  readonly noun: string;
}

export const REQUEST_KIND_COPY = {
  cancel: {
    action: 'Pedir cancelamento',
    title: 'Cancelar o pedido',
    hint: 'O cancelamento só é possível enquanto o pedido ainda não entrou em produção. O ateliê responde por e-mail.',
    noun: 'cancelamento',
  },
  return: {
    action: 'Pedir devolução',
    title: 'Devolver o pedido',
    hint: 'Conte o que aconteceu com a peça. O ateliê responde por e-mail com os próximos passos.',
    noun: 'devolução',
  },
} as const satisfies Record<OrderRequestKind, RequestKindCopy>;

export const REQUEST_STATUS_COPY = {
  requested: 'em análise pelo ateliê',
  approved: 'aprovada',
  rejected: 'recusada',
} as const satisfies Record<OrderRequestStatus, string>;

export const CUSTOMER_COPY = {
  demoMode: 'A consulta de pedidos não está disponível nesta versão de demonstração da loja.',
  orderUnavailable:
    'Não conseguimos abrir este pedido. O link pode estar incompleto ou ter expirado. Peça um link de acesso pelo seu e-mail para ver todos os seus pedidos.',
  orderLoadFailed: 'Não foi possível carregar o pedido agora.',
  ordersLoadFailed: 'Não foi possível carregar seus pedidos agora.',
  linkInvalid: 'Este link de acesso expirou ou já foi usado. Peça um novo link abaixo.',
  sessionExpired: 'Sua sessão expirou. Peça um novo link de acesso para ver seus pedidos.',
  linkSent:
    'Pronto! Se houver pedidos com este e-mail, você vai receber um link de acesso em instantes. Ele vale por 15 minutos.',
  linkRequestFailed: 'Não foi possível enviar o link agora.',
  invalidEmail: 'Informe um e-mail válido, como nome@exemplo.com.',
  requestSent: 'Solicitação enviada. O ateliê vai analisar e responder por e-mail.',
  requestFailed: 'Não foi possível enviar a solicitação agora.',
  reasonTooShort: 'Conte um pouco mais sobre o motivo (pelo menos 5 letras).',
  reasonTooLong: 'O motivo pode ter no máximo 1.000 caracteres.',
  signedOut: 'Você saiu. Para ver seus pedidos de novo, peça um novo link de acesso.',
  signOutFailed: 'Não foi possível sair agora.',
  trackingCopied: 'Código de rastreio copiado.',
  trackingCopyFailed: 'Não foi possível copiar. Selecione o código e copie manualmente.',
  tryAgain: 'Tentar de novo',
} as const;
