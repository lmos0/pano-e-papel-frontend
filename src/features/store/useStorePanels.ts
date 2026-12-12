import { useCallback, useState } from 'react';
import type { ProductId } from '../../domain/catalog';
import { useFocusReturn } from '../../ui/hooks/useFocusReturn';

export type StorePanel = 'none' | 'cart' | 'product' | 'checkout';

export interface StorePanels {
  readonly openPanel: StorePanel;
  /** Kept after closing so the modal keeps its content while it fades out. */
  readonly selectedProductId: ProductId | null;
  /** Changes on every opening so the product form starts fresh. */
  readonly productOpenCount: number;
  readonly checkoutOpenCount: number;
  readonly openCart: () => void;
  readonly openProduct: (productId: ProductId) => void;
  readonly openCheckout: () => void;
  readonly close: () => void;
}

export function useStorePanels(): StorePanels {
  const [openPanel, setOpenPanel] = useState<StorePanel>('none');
  const [selectedProductId, setSelectedProductId] = useState<ProductId | null>(null);
  const [productOpenCount, setProductOpenCount] = useState(0);
  const [checkoutOpenCount, setCheckoutOpenCount] = useState(0);
  const focusReturn = useFocusReturn();

  const rememberFocusIfClosed = useCallback(() => {
    if (openPanel === 'none') focusReturn.remember();
  }, [openPanel, focusReturn]);

  const openCart = useCallback(() => {
    rememberFocusIfClosed();
    setOpenPanel('cart');
  }, [rememberFocusIfClosed]);

  const openProduct = useCallback(
    (productId: ProductId) => {
      rememberFocusIfClosed();
      setSelectedProductId(productId);
      setProductOpenCount((count) => count + 1);
      setOpenPanel('product');
    },
    [rememberFocusIfClosed],
  );

  const openCheckout = useCallback(() => {
    rememberFocusIfClosed();
    setCheckoutOpenCount((count) => count + 1);
    setOpenPanel('checkout');
  }, [rememberFocusIfClosed]);

  const close = useCallback(() => {
    setOpenPanel('none');
    focusReturn.restore();
  }, [focusReturn]);

  return {
    openPanel,
    selectedProductId,
    productOpenCount,
    checkoutOpenCount,
    openCart,
    openProduct,
    openCheckout,
    close,
  };
}
