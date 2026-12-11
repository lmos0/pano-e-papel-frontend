import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  addToCart,
  cartItemCount,
  cartSubtotal,
  changeLineQuantity,
  removeLine,
  type Cart,
} from '../../domain/cart';
import type { Catalog, Product, ProductId } from '../../domain/catalog';
import { ZERO_CENTS, type Cents } from '../../domain/money';
import { createCartStore } from './cartStore';
import type { CartRepository } from './ports';

export interface CartController {
  readonly lines: Cart;
  readonly itemCount: number;
  readonly subtotal: Cents;
  /** Increments on every addition so the bag counter can replay its bounce. */
  readonly additionCount: number;
  readonly findProduct: (productId: ProductId) => Product | undefined;
  readonly add: (
    productId: ProductId,
    quantity: number,
    note: string,
    customization?: Readonly<Record<string, string>>,
  ) => void;
  readonly changeQuantity: (lineKey: string, delta: number) => void;
  readonly remove: (lineKey: string) => void;
  readonly clear: () => void;
}

export function useCart(
  repository: CartRepository,
  catalog: Catalog,
  isLiveCatalogLoaded = false,
): CartController {
  const productsById = useMemo(
    () => new Map(catalog.products.map((product) => [product.id, product])),
    [catalog],
  );
  const [store] = useState(() => createCartStore(repository, (line) => productsById.has(line.productId)));
  const didReconcileRef = useRef(false);

  useEffect(() => {
    if (!isLiveCatalogLoaded || didReconcileRef.current) return;
    didReconcileRef.current = true;
    store.reconcile((line) => productsById.has(line.productId));
  }, [isLiveCatalogLoaded, productsById, store]);

  const lines = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const [additionCount, setAdditionCount] = useState(0);

  const findProduct = useCallback((productId: ProductId) => productsById.get(productId), [productsById]);

  const add = useCallback(
    (
      productId: ProductId,
      quantity: number,
      note: string,
      customization?: Readonly<Record<string, string>>,
    ) => {
      store.update((current) => addToCart(current, productId, quantity, note, customization));
      setAdditionCount((count) => count + 1);
    },
    [store],
  );

  const changeQuantity = useCallback(
    (lineKey: string, delta: number) => {
      store.update((current) => changeLineQuantity(current, lineKey, delta));
    },
    [store],
  );

  const remove = useCallback(
    (lineKey: string) => {
      store.update((current) => removeLine(current, lineKey));
    },
    [store],
  );

  const clear = useCallback(() => {
    store.update(() => []);
  }, [store]);

  const subtotal = cartSubtotal(lines, (productId) => productsById.get(productId)?.priceCents ?? ZERO_CENTS);

  return {
    lines,
    itemCount: cartItemCount(lines),
    subtotal,
    additionCount,
    findProduct,
    add,
    changeQuantity,
    remove,
    clear,
  };
}
