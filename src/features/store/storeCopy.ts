import { pluralize } from '../../shared/text';

export const STORE_COPY = {
  addToCart: 'Colocar na sacola',
  customize: 'Personalizar',
  cartTitle: 'Sua sacolinha',
  emptyCart: 'Sua sacolinha ainda está vazia.',
  checkout: 'Finalizar pedido',
  allCategories: 'Tudo',
  addedToCart: 'adicionado à sacola',
  checkoutPlaceholder: 'Protótipo: aqui entra o checkout (frete, pagamento e confirmação).',
  catalogLoading: 'Só um instante: a loja ainda está carregando os produtos.',
  catalogFailed: 'Não foi possível carregar os produtos agora. Recarregue a página para continuar.',
  inquirySent: 'Mensagem enviada! O ateliê responde em até 2 dias úteis.',
  pieceCount: (count: number) => pluralize(count, 'pecinha', 'pecinhas'),
} as const;

export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/ateliepanoepapel/';
export const WHATSAPP_DISPLAY_NUMBER = '(34) 99945-9555';
export const WHATSAPP_URL = 'https://wa.me/5534999459555';
export const TOAST_DURATION_MS = 3200;
