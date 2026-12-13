import { useSyncExternalStore } from 'react';

export const ADMIN_VIEWS = [
  'overview',
  'orders',
  'products',
  'categories',
  'instagram',
  'messages',
  'shipping',
  'settings',
] as const;
export type AdminView = (typeof ADMIN_VIEWS)[number];

interface ViewConfig {
  readonly title: string;
  /** The URL fragment stays in Portuguese because people see it in the address bar. */
  readonly hash: string;
}

export const VIEW_CONFIG = {
  overview: { title: 'Visão geral', hash: '#visao' },
  orders: { title: 'Pedidos', hash: '#pedidos' },
  products: { title: 'Produtos', hash: '#produtos' },
  categories: { title: 'Categorias', hash: '#categorias' },
  instagram: { title: 'Instagram', hash: '#instagram' },
  messages: { title: 'Mensagens', hash: '#mensagens' },
  shipping: { title: 'Frete', hash: '#frete' },
  settings: { title: 'Configurações', hash: '#configuracoes' },
} as const satisfies Record<AdminView, ViewConfig>;

const DEFAULT_VIEW: AdminView = 'overview';

export function viewFromHash(hash: string): AdminView {
  return ADMIN_VIEWS.find((view) => VIEW_CONFIG[view].hash === hash) ?? DEFAULT_VIEW;
}

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
  };
}

function readHash(): string {
  return window.location.hash;
}

export function useCurrentView(): AdminView {
  return viewFromHash(useSyncExternalStore(subscribeToHash, readHash));
}

export function navigateTo(view: AdminView): void {
  window.location.hash = VIEW_CONFIG[view].hash;
}
