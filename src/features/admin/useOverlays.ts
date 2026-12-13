import { useCallback, useMemo, useState } from 'react';
import type { ProductId } from '../../domain/catalog';
import { useFocusReturn } from '../../ui/hooks/useFocusReturn';
import type { ConfirmRequest } from './common/ConfirmDialog';

export type DrawerContent =
  | { readonly kind: 'order'; readonly orderId: string }
  | { readonly kind: 'productEditor'; readonly productId: ProductId | null; readonly openCount: number }
  | { readonly kind: 'shippingMethodEditor'; readonly methodId: string | null; readonly openCount: number };

/** `openCount` remounts a form each time it opens, so it never shows the previous draft. */
export type ModalContent =
  | { readonly kind: 'confirm'; readonly request: ConfirmRequest }
  | { readonly kind: 'priceAdjustment'; readonly openCount: number }
  | { readonly kind: 'priceHistory' }
  | { readonly kind: 'instagramPost'; readonly openCount: number }
  | { readonly kind: 'changePassword'; readonly openCount: number };

interface Overlay<T> {
  /** Kept after closing so the panel keeps its content while it slides away. */
  readonly content: T | null;
  readonly isOpen: boolean;
}

const CLOSED: Overlay<never> = { content: null, isOpen: false };

export interface Overlays {
  readonly drawer: Overlay<DrawerContent>;
  readonly modal: Overlay<ModalContent>;
  readonly isMenuOpen: boolean;
  readonly openDrawer: (content: DrawerContent) => void;
  readonly closeDrawer: () => void;
  readonly openModal: (content: ModalContent) => void;
  readonly closeModal: () => void;
  readonly toggleMenu: () => void;
  readonly closeMenu: () => void;
  readonly closeAll: () => void;
  /** Closes only the topmost layer, as Escape should. */
  readonly closeTopmost: () => void;
}

export function useOverlays(): Overlays {
  const [drawer, setDrawer] = useState<Overlay<DrawerContent>>(CLOSED);
  const [modal, setModal] = useState<Overlay<ModalContent>>(CLOSED);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const drawerFocus = useFocusReturn();
  const modalFocus = useFocusReturn();

  const openDrawer = useCallback(
    (content: DrawerContent) => {
      if (!drawer.isOpen) drawerFocus.remember();
      setDrawer({ content, isOpen: true });
    },
    [drawer.isOpen, drawerFocus],
  );

  const closeDrawer = useCallback(() => {
    setDrawer((current) => ({ ...current, isOpen: false }));
    drawerFocus.restore();
  }, [drawerFocus]);

  const openModal = useCallback(
    (content: ModalContent) => {
      modalFocus.remember();
      setModal({ content, isOpen: true });
    },
    [modalFocus],
  );

  const closeModal = useCallback(() => {
    setModal((current) => ({ ...current, isOpen: false }));
    modalFocus.restore();
  }, [modalFocus]);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((isOpen) => !isOpen);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const closeAll = useCallback(() => {
    setModal((current) => ({ ...current, isOpen: false }));
    setDrawer((current) => ({ ...current, isOpen: false }));
    setIsMenuOpen(false);
  }, []);

  const closeTopmost = useCallback(() => {
    if (modal.isOpen) {
      closeModal();
      return;
    }
    if (drawer.isOpen) {
      closeDrawer();
      return;
    }
    setIsMenuOpen(false);
  }, [modal.isOpen, drawer.isOpen, closeModal, closeDrawer]);

  return useMemo(
    () => ({
      drawer,
      modal,
      isMenuOpen,
      openDrawer,
      closeDrawer,
      openModal,
      closeModal,
      toggleMenu,
      closeMenu,
      closeAll,
      closeTopmost,
    }),
    [
      drawer,
      modal,
      isMenuOpen,
      openDrawer,
      closeDrawer,
      openModal,
      closeModal,
      toggleMenu,
      closeMenu,
      closeAll,
      closeTopmost,
    ],
  );
}
