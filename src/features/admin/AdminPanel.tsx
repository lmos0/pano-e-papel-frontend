import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { AdminProduct } from '../../domain/adminProduct';
import { unreadCount } from '../../domain/messages';
import { assertNever } from '../../shared/assertNever';
import { classNames } from '../../ui/classNames';
import { useCurrentTime } from '../../ui/hooks/useCurrentTime';
import { useEscapeKey } from '../../ui/hooks/useEscapeKey';
import { useToast } from '../../ui/hooks/useToast';
import { Toast } from '../../ui/Toast';
import type { AdminData } from './adminData';
import { AdminServicesProvider, useAdminServices } from './AdminServicesContext';
import { useCurrentView, VIEW_CONFIG, type AdminView } from './adminViews';
import { ConfirmDialog } from './common/ConfirmDialog';
import { Drawer } from './common/Drawer';
import { Modal } from './common/Modal';
import { InstagramView } from './instagram/InstagramView';
import { Sidebar } from './layout/Sidebar';
import { TopBarActions } from './layout/TopBarActions';
import { MessagesView } from './messages/MessagesView';
import { OrderDrawerContent } from './orders/OrderDrawerContent';
import { OrdersView } from './orders/OrdersView';
import { OverviewView } from './overview/OverviewView';
import type { AdminServices } from './ports';
import { PriceAdjustmentDialog } from './products/PriceAdjustmentDialog';
import { ProductEditor } from './products/ProductEditor';
import { ProductsView } from './products/ProductsView';
import { useAdminController, type AdminController } from './useAdminController';
import { useAdminData } from './useAdminData';
import { useOverlays, type DrawerContent, type ModalContent, type Overlays } from './useOverlays';

const STORAGE_FULL_MESSAGE =
  'As fotos não cabem no armazenamento do navegador. No protótipo, elas somem ao recarregar.';

interface PanelContext {
  readonly data: AdminData;
  readonly now: Date;
  readonly services: AdminServices;
  readonly controller: AdminController;
  readonly overlays: Overlays;
  readonly notify: (message: string) => void;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
}

function CurrentView({ view, context }: { readonly view: AdminView; readonly context: PanelContext }) {
  const { data, now, controller, findProduct } = context;
  switch (view) {
    case 'overview':
      return (
        <OverviewView
          data={data}
          now={now}
          findProduct={findProduct}
          onOrderOpen={controller.orders.open}
          onMessageOpen={controller.messages.goTo}
        />
      );
    case 'orders':
      return (
        <OrdersView
          orders={data.orders}
          now={now}
          findProduct={findProduct}
          onOrderOpen={controller.orders.open}
        />
      );
    case 'products':
      return (
        <ProductsView
          products={data.products}
          categories={context.services.categories}
          onEdit={(product) => {
            controller.products.openEditor(product.id);
          }}
          onRemove={controller.products.requestRemoval}
          onPriceCommit={controller.products.commitPrice}
          onVisibilityChange={controller.products.changeVisibility}
        />
      );
    case 'instagram':
      return (
        <InstagramView
          posts={data.instagramPosts}
          syncedAt={data.instagramSyncedAt}
          now={now}
          onToggle={controller.instagram.toggle}
          onMove={controller.instagram.move}
          onSynced={controller.instagram.finishSync}
        />
      );
    case 'messages':
      return (
        <MessagesView
          messages={data.messages}
          filter={controller.messages.filter}
          openMessageId={controller.messages.openMessageId}
          now={now}
          onFilterChange={controller.messages.setFilter}
          onOpen={controller.messages.open}
          onClose={controller.messages.close}
          onReply={controller.messages.reply}
          onStatusChange={controller.messages.changeStatus}
          onMarkUnread={controller.messages.markUnread}
          onNotesChange={controller.messages.changeNotes}
        />
      );
    default:
      return assertNever(view);
  }
}

function DrawerBody({
  content,
  titleId,
  context,
}: {
  readonly content: DrawerContent;
  readonly titleId: string;
  readonly context: PanelContext;
}) {
  const { data, controller, overlays, services } = context;
  if (content.kind === 'order') {
    const order = data.orders.find((candidate) => candidate.id === content.orderId);
    if (order === undefined) return null;
    return (
      <OrderDrawerContent
        order={order}
        now={context.now}
        titleId={titleId}
        findProduct={context.findProduct}
        onClose={overlays.closeDrawer}
        onStatusSubmit={controller.orders.submitStatus}
        onNotice={context.notify}
      />
    );
  }
  const product =
    content.productId === null ? null : (data.products.find((item) => item.id === content.productId) ?? null);
  return (
    <ProductEditor
      key={content.openCount}
      product={product}
      categories={services.categories}
      titleId={titleId}
      imageReader={services.imageReader}
      idGenerator={services.idGenerator}
      onSave={controller.products.save}
      onRemove={controller.products.requestRemoval}
      onClose={overlays.closeDrawer}
      onNotice={context.notify}
    />
  );
}

function ModalBody({
  content,
  titleId,
  context,
}: {
  readonly content: ModalContent;
  readonly titleId: string;
  readonly context: PanelContext;
}) {
  const { controller, overlays } = context;
  if (content.kind === 'confirm') {
    return (
      <ConfirmDialog
        request={content.request}
        titleId={titleId}
        onCancel={overlays.closeModal}
        onConfirm={() => {
          controller.confirmAccepted(content.request);
        }}
      />
    );
  }
  return (
    <PriceAdjustmentDialog
      key={content.openCount}
      products={context.data.products}
      categories={context.services.categories}
      titleId={titleId}
      onCancel={overlays.closeModal}
      onApply={controller.products.applyPriceAdjustment}
    />
  );
}

function drawerContentKey(content: DrawerContent | null): string {
  if (content === null) return 'none';
  return content.kind === 'order' ? `order-${content.orderId}` : `product-${content.openCount}`;
}

function AdminPanelContent() {
  const services = useAdminServices();
  const toast = useToast();
  const notify = toast.show;
  const handleStorageFull = useCallback(() => {
    notify(STORAGE_FULL_MESSAGE);
  }, [notify]);
  const { data, dispatch } = useAdminData(services.repository, handleStorageFull);
  const view = useCurrentView();
  const overlays = useOverlays();
  const now = useCurrentTime(services.clock);
  const controller = useAdminController({ data, dispatch, overlays, services, notify });
  const [userEmail] = useState(() => services.session.currentEmail() ?? '');
  const mainRef = useRef<HTMLElement>(null);
  const drawerTitleId = useId();
  const modalTitleId = useId();
  const { closeAll } = overlays;

  useEffect(() => {
    function handleHashChange() {
      closeAll();
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [closeAll]);

  useEffect(() => {
    document.title = `${VIEW_CONFIG[view].title} · Painel Pano e Papel`;
  }, [view]);

  useEscapeKey(overlays.modal.isOpen || overlays.drawer.isOpen || overlays.isMenuOpen, overlays.closeTopmost);

  const productsById = useMemo(
    () => new Map<string, AdminProduct>(data.products.map((product) => [product.id, product])),
    [data.products],
  );
  const findProduct = useCallback((productId: string) => productsById.get(productId), [productsById]);

  const context: PanelContext = { data, now, services, controller, overlays, notify, findProduct };
  const badges = {
    orders: data.orders.filter((order) => order.status === 'new').length,
    messages: unreadCount(data.messages),
  };

  return (
    <div
      className={classNames(
        'pagina-painel',
        overlays.isMenuOpen && 'menu-aberto',
        overlays.drawer.isOpen && 'gaveta-aberta',
      )}
    >
      <Sidebar
        currentView={view}
        badges={badges}
        userEmail={userEmail}
        storeUrl={services.storeUrl}
        loginUrl={services.loginUrl}
        onNavigate={overlays.closeMenu}
        onRestoreRequest={controller.session.requestRestore}
        onSignOut={controller.session.signOut}
      />
      <div className="principal">
        <header className="barra-topo">
          <button
            type="button"
            className="menu-btn"
            aria-controls="lateral"
            aria-expanded={overlays.isMenuOpen}
            aria-label="Abrir menu"
            onClick={overlays.toggleMenu}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <h1>{VIEW_CONFIG[view].title}</h1>
          <div className="barra-topo-acoes">
            <TopBarActions
              view={view}
              storeUrl={services.storeUrl}
              onExport={controller.orders.export}
              onPriceAdjustment={controller.products.openPriceAdjustment}
              onNewProduct={() => {
                controller.products.openEditor(null);
              }}
            />
          </div>
        </header>
        <main ref={mainRef} className="conteudo" tabIndex={-1}>
          <CurrentView view={view} context={context} />
        </main>
      </div>

      <div
        className="sombra"
        role="presentation"
        onClick={() => {
          overlays.closeDrawer();
          overlays.closeMenu();
        }}
      ></div>
      <Drawer
        isOpen={overlays.drawer.isOpen}
        titleId={drawerTitleId}
        contentKey={drawerContentKey(overlays.drawer.content)}
      >
        {overlays.drawer.content !== null && (
          <DrawerBody content={overlays.drawer.content} titleId={drawerTitleId} context={context} />
        )}
      </Drawer>
      <Modal isOpen={overlays.modal.isOpen} titleId={modalTitleId} onClose={overlays.closeModal}>
        {overlays.modal.content !== null && (
          <ModalBody content={overlays.modal.content} titleId={modalTitleId} context={context} />
        )}
      </Modal>
      <Toast message={toast.message} isVisible={toast.isVisible} />
    </div>
  );
}

interface AdminPanelProps {
  readonly services: AdminServices;
}

export function AdminPanel({ services }: AdminPanelProps) {
  return (
    <AdminServicesProvider services={services}>
      <AdminPanelContent />
    </AdminServicesProvider>
  );
}
