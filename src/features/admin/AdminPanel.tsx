import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { AdminProduct } from '../../domain/adminProduct';
import { unreadCount } from '../../domain/messages';
import { countOpenRequests } from '../../domain/orders';
import { assertNever } from '../../shared/assertNever';
import { isAbortError } from '../../shared/errors';
import { classNames } from '../../ui/classNames';
import { useCurrentTime } from '../../ui/hooks/useCurrentTime';
import { useEscapeKey } from '../../ui/hooks/useEscapeKey';
import { useToast } from '../../ui/hooks/useToast';
import { Toast } from '../../ui/Toast';
import { useCanChangePassword } from './account/useCanChangePassword';
import { AdminServicesProvider, useAdminServices } from './AdminServicesContext';
import { useCurrentView, VIEW_CONFIG } from './adminViews';
import { Drawer } from './common/Drawer';
import { Modal } from './common/Modal';
import { CurrentView } from './layout/CurrentView';
import { DrawerBody } from './layout/DrawerBody';
import { ModalBody } from './layout/ModalBody';
import type { PanelContext } from './layout/panelContext';
import { Sidebar } from './layout/Sidebar';
import { TopBarActions } from './layout/TopBarActions';
import type { AdminServices } from './ports';
import { useAdminController } from './useAdminController';
import { useAdminData, type AdminLoadState } from './useAdminData';
import { useOverlays, type DrawerContent } from './useOverlays';

const STORAGE_FULL_MESSAGE =
  'As fotos não cabem no armazenamento do navegador. No protótipo, elas somem ao recarregar.';

function drawerContentKey(content: DrawerContent | null): string {
  if (content === null) return 'none';
  switch (content.kind) {
    case 'order':
      return `order-${content.orderId}`;
    case 'productEditor':
      return `product-${content.openCount}`;
    case 'shippingMethodEditor':
      return `shipping-method-${content.openCount}`;
    default:
      return assertNever(content);
  }
}

interface MainPanelBodyProps {
  readonly loadState: AdminLoadState;
  readonly view: ReturnType<typeof useCurrentView>;
  readonly context: PanelContext;
  readonly onRetry: () => void;
}

function MainPanelBody({ loadState, view, context, onRetry }: MainPanelBodyProps) {
  if (loadState.status === 'loading') {
    return (
      <section className="painel" aria-busy="true">
        <p className="ajuda">Carregando dados do ateliê…</p>
      </section>
    );
  }
  if (loadState.status === 'error') {
    return (
      <section className="painel" role="alert">
        <p>{loadState.message}</p>
        <button type="button" className="btn btn-primario" onClick={onRetry}>
          Tentar novamente
        </button>
      </section>
    );
  }
  return <CurrentView view={view} context={context} />;
}

function AdminPanelContent() {
  const services = useAdminServices();
  const toast = useToast();
  const notify = toast.show;
  const handleStorageFull = useCallback(() => {
    notify(STORAGE_FULL_MESSAGE);
  }, [notify]);
  const { data, dispatch, loadState, reload } = useAdminData(
    services.repository,
    handleStorageFull,
    services.gateway,
  );
  const view = useCurrentView();
  const overlays = useOverlays();
  const now = useCurrentTime(services.clock);
  const controller = useAdminController({ data, dispatch, overlays, services, notify, reload });
  const [userEmail, setUserEmail] = useState(() => services.session.currentEmail() ?? '');
  const canChangePassword = useCanChangePassword(services.account);
  const mainRef = useRef<HTMLElement>(null);
  const drawerTitleId = useId();
  const modalTitleId = useId();
  const { closeAll } = overlays;

  useEffect(() => {
    const { gateway } = services;
    if (gateway === undefined) return;
    const controllerAbort = new AbortController();

    gateway
      .fetchSessionEmail(controllerAbort.signal)
      .then((email) => {
        if (!controllerAbort.signal.aborted && email !== '') setUserEmail(email);
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return; // Expected on unmount.
      });

    return () => {
      controllerAbort.abort();
    };
  }, [services]);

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
    // Paid orders to start and requests to decide: both wait for the studio.
    orders: data.orders.filter((order) => order.status === 'paid').length + countOpenRequests(data.orders),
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
        isRemoteMode={services.gateway !== undefined}
        onNavigate={overlays.closeMenu}
        onRestoreRequest={controller.session.requestRestore}
        onSignOut={controller.session.signOut}
        onChangePasswordRequest={canChangePassword ? controller.session.openPasswordChange : undefined}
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
              onPriceHistory={controller.products.openPriceHistory}
              onNewProduct={() => {
                controller.products.openEditor(null);
              }}
              onNewInstagramPost={controller.instagram.openAddForm}
              onNewShippingMethod={() => {
                controller.shipping.openMethodEditor(null);
              }}
            />
          </div>
        </header>
        <main ref={mainRef} className="conteudo" tabIndex={-1}>
          <MainPanelBody loadState={loadState} view={view} context={context} onRetry={reload} />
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
