import { isOpenOrder, type Order } from './orders';

export const MIN_OPEN_ORDERS_LIMIT = 1;
export const MAX_OPEN_ORDERS_LIMIT = 500;
export const MAX_PAUSED_MESSAGE_LENGTH = 200;
export const DEFAULT_PAUSED_MESSAGE =
  'O ateliê está com a agenda cheia e volta a receber pedidos em breve. Obrigada pela paciência ♡';

/** The single store_settings row: how many orders the studio takes at a time. */
export interface StoreSettings {
  /** Orders awaiting payment, paid or in production; null means no limit. */
  readonly openOrdersLimit: number | null;
  readonly isPaused: boolean;
  /** Shown in the store while it is paused or full. */
  readonly pausedMessage: string;
}

export type StoreAvailability = 'open' | 'paused' | 'full';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  openOrdersLimit: null,
  isPaused: false,
  pausedMessage: DEFAULT_PAUSED_MESSAGE,
};

export function countOpenOrders(orders: readonly Order[]): number {
  return orders.filter(isOpenOrder).length;
}

export function storeAvailability(settings: StoreSettings, openOrderCount: number): StoreAvailability {
  if (settings.isPaused) return 'paused';
  if (settings.openOrdersLimit !== null && openOrderCount >= settings.openOrdersLimit) return 'full';
  return 'open';
}
