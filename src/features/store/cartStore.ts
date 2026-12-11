import type { Cart, CartLine } from '../../domain/cart';
import type { CartRepository } from './ports';

const EMPTY_CART: Cart = [];

export interface CartStore {
  readonly subscribe: (onChange: () => void) => () => void;
  readonly getSnapshot: () => Cart;
  /** What pre-rendered HTML shows, and what hydration must match: an empty bag. */
  readonly getServerSnapshot: () => Cart;
  readonly update: (change: (cart: Cart) => Cart) => void;
  readonly reconcile: (isLineKept: (line: CartLine) => boolean) => void;
}

/**
 * The bag lives in browser storage, outside React. It is read lazily on the client only,
 * so the page renders the same on the server and on its first client pass.
 */
export function createCartStore(
  repository: CartRepository,
  isLineKept: (line: CartLine) => boolean,
): CartStore {
  let current: Cart | null = null;
  const listeners = new Set<() => void>();

  function notifyAll(): void {
    listeners.forEach((notify) => {
      notify();
    });
  }

  function read(): Cart {
    current ??= repository.load().filter(isLineKept);
    return current;
  }

  return {
    subscribe(onChange) {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
    getSnapshot: read,
    getServerSnapshot: () => EMPTY_CART,
    update(change) {
      current = change(read());
      repository.save(current);
      notifyAll();
    },
    reconcile(predicate) {
      const next = repository.load().filter(predicate);
      current = next;
      notifyAll();
    },
  };
}
