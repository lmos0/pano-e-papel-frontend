import type { Catalog } from '../../domain/catalog';
import type { Cart } from '../../domain/cart';
import type { Clock } from '../../shared/clock';

export interface CartRepository {
  load(): Cart;
  save(cart: Cart): void;
}

export interface StoreServices {
  readonly catalog: Catalog;
  readonly cartRepository: CartRepository;
  readonly clock: Clock;
}
