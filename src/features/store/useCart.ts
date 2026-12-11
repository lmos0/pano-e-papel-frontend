import { useCallback, useEffect, useMemo, useState } from 'react';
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
import type { CartRepository } from './ports';

export interface CartController {
  readonly lines: Cart;
  readonly itemCount: number;
  readonly subtotal: Cents;
  /** Increments on every addition so the bag counter can replay its bounce. */
  readonly additionCount: number;
  readonly findProduct: (productId: ProductId) => Product | undefined;
  readonly add: (productId: ProductId, quantity: number, note: string) => void;
  readonly changeQuantity: (lineKey: string, delta: number) => void;
  readonly remove: (lineKey: string) => void;
}

export function useCart(repository: CartRepository, catalog: Catalog): CartController {
  const productsById = useMemo(
    () => new Map(catalog.products.map((product) => [product.id, product])),
    [catalog],
  );
  // Lines for products that left the catalog are dropped on load.
  const [lines, setLines] = useState<Cart>(() =>
    repository.load().filter((line) => productsById.has(line.productId)),
  );
  const [additionCount, setAdditionCount] = useState(0);

  useEffect(() => {
    repository.save(lines);
  }, [repository, lines]);

  const findProduct = useCallback((productId: ProductId) => productsById.get(productId), [productsById]);

  const add = useCallback((productId: ProductId, quantity: number, note: string) => {
    setLines((current) => addToCart(current, productId, quantity, note));
    setAdditionCount((count) => count + 1);
  }, []);

  const changeQuantity = useCallback((lineKey: string, delta: number) => {
    setLines((current) => changeLineQuantity(current, lineKey, delta));
  }, []);

  const remove = useCallback((lineKey: string) => {
    setLines((current) => removeLine(current, lineKey));
  }, []);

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
  };
}
