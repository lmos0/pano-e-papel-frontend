import { useRef, useState } from 'react';
import { findCategoryName, isCustomizable, type CategoryId, type Product } from '../../domain/catalog';
import { classNames } from '../../ui/classNames';
import { useBodyClass } from '../../ui/hooks/useBodyClass';
import { useCurrentTime } from '../../ui/hooks/useCurrentTime';
import { useEscapeKey } from '../../ui/hooks/useEscapeKey';
import { useScrolledPast } from '../../ui/hooks/useScrolledPast';
import { useTimedMessage } from '../../ui/hooks/useTimedMessage';
import { AboutSection } from './AboutSection';
import { CartDrawer } from './CartDrawer';
import { CustomOrdersSection } from './CustomOrdersSection';
import { Hero } from './Hero';
import { Highlights } from './Highlights';
import { InstagramSection } from './InstagramSection';
import { ProductModal } from './ProductModal';
import { ShopSection, type CategoryFilter } from './ShopSection';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { STORE_COPY, TOAST_DURATION_MS } from './storeCopy';
import { StoreServicesProvider, useStoreServices } from './StoreServicesContext';
import { StoreToast, type StoreToastMessage } from './StoreToast';
import { useCart } from './useCart';
import { useStorePanels } from './useStorePanels';
import type { StoreServices } from './ports';

const SCROLLED_HEADER_THRESHOLD_PX = 12;

function plainToast(text: string): StoreToastMessage {
  return { highlight: null, text, hasCartShortcut: false };
}

function StoreContent() {
  const { catalog, cartRepository, clock } = useStoreServices();
  const cart = useCart(cartRepository, catalog);
  const panels = useStorePanels();
  const toast = useTimedMessage<StoreToastMessage>(TOAST_DURATION_MS);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isScrolled = useScrolledPast(SCROLLED_HEADER_THRESHOLD_PX);
  const now = useCurrentTime(clock);
  const shopRef = useRef<HTMLElement>(null);
  const isPanelOpen = panels.openPanel !== 'none';

  useBodyClass('pp-travado', isPanelOpen);
  useEscapeKey(isPanelOpen, panels.close);

  const selectedProduct =
    panels.selectedProductId === null ? null : (cart.findProduct(panels.selectedProductId) ?? null);

  function showCategory(categoryId: CategoryId) {
    setCategoryFilter(categoryId);
    setIsMenuOpen(false);
    shopRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  function addAndNotify(product: Product, quantity: number, note: string) {
    cart.add(product.id, quantity, note);
    toast.show({ highlight: product.name, text: STORE_COPY.addedToCart, hasCartShortcut: true });
  }

  function handleAddRequest(product: Product) {
    if (isCustomizable(product)) {
      panels.openProduct(product.id);
      return;
    }
    addAndNotify(product, 1, '');
  }

  function handleProductSubmit(product: Product, quantity: number, note: string) {
    addAndNotify(product, quantity, note);
    panels.close();
  }

  function openCartFromToast() {
    toast.hide();
    panels.openCart();
  }

  return (
    <div
      className={classNames(
        isScrolled && 'rolou',
        isMenuOpen && 'menu-aberto',
        panels.openPanel === 'cart' && 'pp-sacola-aberta',
        panels.openPanel === 'product' && 'pp-modal-aberto',
      )}
    >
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
          onInquirySubmitted={() => {
            toast.show(plainToast(STORE_COPY.inquirySent));
          }}
        />
        <InstagramSection />
      </main>
      <SiteFooter
        categories={catalog.categories}
        year={now.getFullYear()}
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
        findProduct={cart.findProduct}
        onClose={panels.close}
        onQuantityChange={cart.changeQuantity}
        onRemove={cart.remove}
        onCheckout={() => {
          toast.show(plainToast(STORE_COPY.checkoutPlaceholder));
        }}
      />
      <ProductModal
        isOpen={panels.openPanel === 'product'}
        product={selectedProduct}
        categoryName={
          selectedProduct === null ? '' : findCategoryName(catalog.categories, selectedProduct.categoryId)
        }
        formKey={panels.productOpenCount}
        onClose={panels.close}
        onSubmit={handleProductSubmit}
      />
      <StoreToast message={toast.message} isVisible={toast.isVisible} onCartOpen={openCartFromToast} />
    </div>
  );
}

interface StorePageProps {
  readonly services: StoreServices;
}

export function StorePage({ services }: StorePageProps) {
  return (
    <StoreServicesProvider services={services}>
      <StoreContent />
    </StoreServicesProvider>
  );
}
