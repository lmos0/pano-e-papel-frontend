import { useRef, useState } from 'react';
import { findCategoryName, isCustomizable, type CategoryId, type Product } from '../../domain/catalog';
import { classNames } from '../../ui/classNames';
import { useBodyClass } from '../../ui/hooks/useBodyClass';
import { useEscapeKey } from '../../ui/hooks/useEscapeKey';
import { useScrolledPast } from '../../ui/hooks/useScrolledPast';
import { useTimedMessage } from '../../ui/hooks/useTimedMessage';
import { AboutSection } from './AboutSection';
import { CartDrawer } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import { CustomOrdersSection } from './CustomOrdersSection';
import { Hero } from './Hero';
import { Highlights } from './Highlights';
import { InstagramSection } from './InstagramSection';
import type { StoreAvailabilityInfo, StoreServices } from './ports';
import { ProductModal } from './ProductModal';
import { ShopSection, type CategoryFilter } from './ShopSection';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { STORE_COPY, TOAST_DURATION_MS } from './storeCopy';
import { StoreServicesProvider, useStoreServices } from './StoreServicesContext';
import { StoreToast, type StoreToastMessage } from './StoreToast';
import { useCart } from './useCart';
import { useStoreCatalog, type LiveCatalogStatus } from './useStoreCatalog';
import { useStorePanels, type StorePanel } from './useStorePanels';

const SCROLLED_HEADER_THRESHOLD_PX = 12;

/**
 * With a backend, the bundled catalog on screen is only a placeholder: its ids are not the backend's,
 * so nothing may go into the bag or to checkout until the real catalog arrives.
 */
const PURCHASE_BLOCKED_MESSAGES = {
  not_configured: null,
  loaded: null,
  loading: STORE_COPY.catalogLoading,
  failed: STORE_COPY.catalogFailed,
} as const satisfies Record<LiveCatalogStatus, string | null>;

function plainToast(text: string): StoreToastMessage {
  return { highlight: null, text, hasCartShortcut: false };
}

function storeRootClassName(isScrolled: boolean, isMenuOpen: boolean, openPanel: StorePanel): string {
  const isModalOpen = openPanel === 'product' || openPanel === 'checkout';
  return classNames(
    isScrolled && 'rolou',
    isMenuOpen && 'menu-aberto',
    openPanel === 'cart' && 'pp-sacola-aberta',
    isModalOpen && 'pp-modal-aberto',
  );
}

function StorePausedBanner({ store }: { readonly store: StoreAvailabilityInfo }) {
  if (store.acceptingOrders || store.pausedMessage === '') return null;
  return (
    <div className="loja-aviso" role="status">
      <p className="loja-aviso-rotulo">recado do ateliê</p>
      <p>{store.pausedMessage}</p>
    </div>
  );
}

interface StoreContentProps {
  /** Decided when the page is rendered, so pre-rendered HTML and hydration agree. */
  readonly copyrightYear: number;
}

function StoreContent({ copyrightYear }: StoreContentProps) {
  const { catalog: initialCatalog, cartRepository, gateway, addressLookup } = useStoreServices();
  const { catalog, store, instagramPosts, liveCatalogStatus } = useStoreCatalog(initialCatalog, gateway);
  const cart = useCart(cartRepository, catalog, liveCatalogStatus === 'loaded');
  const purchaseBlockedMessage = PURCHASE_BLOCKED_MESSAGES[liveCatalogStatus];
  const panels = useStorePanels();
  const toast = useTimedMessage<StoreToastMessage>(TOAST_DURATION_MS);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isScrolled = useScrolledPast(SCROLLED_HEADER_THRESHOLD_PX);
  const shopRef = useRef<HTMLElement>(null);
  const isPanelOpen = panels.openPanel !== 'none';

  useBodyClass('pp-travado', isPanelOpen);
  useEscapeKey(isPanelOpen, panels.close);

  const selectedProduct =
    panels.selectedProductId === null ? null : (cart.findProduct(panels.selectedProductId) ?? null);
  const selectedCategoryName =
    selectedProduct === null ? '' : findCategoryName(catalog.categories, selectedProduct.categoryId);
  const submitInquiry =
    gateway === undefined
      ? undefined
      : (input: Parameters<typeof gateway.submitQuoteRequest>[0]) => gateway.submitQuoteRequest(input);

  function showCategory(categoryId: CategoryId) {
    setCategoryFilter(categoryId);
    setIsMenuOpen(false);
    shopRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  function addAndNotify(
    product: Product,
    quantity: number,
    note: string,
    customization?: Readonly<Record<string, string>>,
  ) {
    cart.add(product.id, quantity, note, customization);
    toast.show({ highlight: product.name, text: STORE_COPY.addedToCart, hasCartShortcut: true });
  }

  function handleAddRequest(product: Product) {
    if (isCustomizable(product)) {
      panels.openProduct(product.id);
      return;
    }
    if (purchaseBlockedMessage !== null) {
      toast.show(plainToast(purchaseBlockedMessage));
      return;
    }
    addAndNotify(product, 1, '');
  }

  function handleProductSubmit(
    product: Product,
    quantity: number,
    note: string,
    customization?: Readonly<Record<string, string>>,
  ) {
    if (purchaseBlockedMessage !== null) {
      toast.show(plainToast(purchaseBlockedMessage));
      return;
    }
    addAndNotify(product, quantity, note, customization);
    panels.close();
  }

  function handleCheckoutRequest() {
    if (purchaseBlockedMessage !== null) {
      toast.show(plainToast(purchaseBlockedMessage));
      return;
    }
    if (gateway === undefined) {
      toast.show(plainToast(STORE_COPY.checkoutPlaceholder));
      return;
    }
    panels.openCheckout();
  }

  function openCartFromToast() {
    toast.hide();
    panels.openCart();
  }

  return (
    <div className={storeRootClassName(isScrolled, isMenuOpen, panels.openPanel)}>
      <SiteHeader
        itemCount={cart.itemCount}
        additionCount={cart.additionCount}
        isMenuOpen={isMenuOpen}
        onMenuToggle={() => {
          setIsMenuOpen((isOpen) => !isOpen);
        }}
        onNavigate={() => {
          setIsMenuOpen(false);
        }}
        onCartOpen={panels.openCart}
      />
      <main id="topo">
        <Hero onCategorySelect={showCategory} />
        <Highlights />
        <StorePausedBanner store={store} />
        <ShopSection
          ref={shopRef}
          catalog={catalog}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          onProductOpen={(product) => {
            panels.openProduct(product.id);
          }}
          onAddRequest={handleAddRequest}
        />
        <AboutSection />
        <CustomOrdersSection
          onSubmitInquiry={submitInquiry}
          onInquirySubmitted={() => {
            toast.show(plainToast(STORE_COPY.inquirySent));
          }}
        />
        <InstagramSection posts={instagramPosts} />
      </main>
      <SiteFooter
        categories={catalog.categories}
        year={copyrightYear}
        onCategorySelect={showCategory}
        onNewsletterSubmitted={() => {
          toast.show(plainToast(STORE_COPY.newsletterJoined));
        }}
      />

      <div className="pp-overlay" role="presentation" onClick={panels.close}></div>
      <CartDrawer
        isOpen={panels.openPanel === 'cart'}
        lines={cart.lines}
        subtotal={cart.subtotal}
        isStoreAcceptingOrders={store.acceptingOrders}
        pausedMessage={store.pausedMessage}
        findProduct={cart.findProduct}
        onClose={panels.close}
        onQuantityChange={cart.changeQuantity}
        onRemove={cart.remove}
        onCheckout={handleCheckoutRequest}
      />
      <ProductModal
        isOpen={panels.openPanel === 'product'}
        product={selectedProduct}
        categoryName={selectedCategoryName}
        formKey={panels.productOpenCount}
        onClose={panels.close}
        onSubmit={handleProductSubmit}
      />
      {gateway !== undefined && (
        <CheckoutModal
          isOpen={panels.openPanel === 'checkout'}
          formKey={panels.checkoutOpenCount}
          lines={cart.lines}
          subtotal={cart.subtotal}
          gateway={gateway}
          addressLookup={addressLookup}
          findProduct={cart.findProduct}
          onOrderCreated={cart.clear}
          onClose={panels.close}
        />
      )}
      <StoreToast message={toast.message} isVisible={toast.isVisible} onCartOpen={openCartFromToast} />
    </div>
  );
}

interface StorePageProps extends StoreContentProps {
  readonly services: StoreServices;
}

export function StorePage({ services, copyrightYear }: StorePageProps) {
  return (
    <StoreServicesProvider services={services}>
      <StoreContent copyrightYear={copyrightYear} />
    </StoreServicesProvider>
  );
}
