import { useRef, type Dispatch } from 'react';
import type { AdminAction } from './adminActions';
import type { AdminData } from './adminData';
import type { ConfirmRequest } from './common/ConfirmDialog';
import { createCategoryController, type CategoryController } from './controllers/categoryController';
import type { ControllerDependencies } from './controllers/controllerDependencies';
import { createInstagramController, type InstagramController } from './controllers/instagramController';
import { createOrderController, type OrderController } from './controllers/orderController';
import { createProductController, type ProductController } from './controllers/productController';
import { createSettingsController, type SettingsController } from './controllers/settingsController';
import { useMessageController, type MessageController } from './controllers/useMessageController';
import type { AdminServices } from './ports';
import type { Overlays } from './useOverlays';

export interface SessionController {
  readonly requestRestore: () => void;
  readonly signOut: () => void;
}

export interface AdminController {
  readonly messages: MessageController;
  readonly orders: OrderController;
  readonly products: ProductController;
  readonly categories: CategoryController;
  readonly instagram: InstagramController;
  readonly settings: SettingsController;
  readonly session: SessionController;
  readonly confirmAccepted: (request: ConfirmRequest) => void;
}

interface AdminControllerInput {
  readonly data: AdminData;
  readonly dispatch: Dispatch<AdminAction>;
  readonly overlays: Overlays;
  readonly services: AdminServices;
  readonly notify: (message: string) => void;
  readonly reload: () => void;
}

/** Use cases of the panel: each one updates the data (local or via API) and tells the person what happened. */
export function useAdminController({
  data,
  dispatch,
  overlays,
  services,
  notify,
  reload,
}: AdminControllerInput): AdminController {
  const openCountRef = useRef(0);
  const messages = useMessageController({ dispatch, services, notify });

  const dependencies: ControllerDependencies = {
    data,
    dispatch,
    overlays,
    services,
    notify,
    confirm: (request) => {
      overlays.openModal({ kind: 'confirm', request });
    },
    nextOpenCount: () => {
      openCountRef.current += 1;
      return openCountRef.current;
    },
  };

  function requestRestore() {
    if (services.gateway !== undefined) {
      reload();
      overlays.closeMenu();
      notify('Dados atualizados a partir do servidor.');
      return;
    }
    dependencies.confirm({
      title: 'Restaurar os dados de exemplo?',
      text: 'Tudo o que você mudou neste protótipo (produtos, categorias, pedidos, mensagens, configurações) volta ao estado inicial.',
      confirmLabel: 'Restaurar',
      onConfirm: () => {
        dispatch({ scope: 'demo', type: 'dataReset', data: services.repository.reset() });
        messages.close();
        overlays.closeMenu();
        notify('Dados de exemplo restaurados.');
      },
    });
  }

  return {
    messages,
    orders: createOrderController(dependencies),
    products: createProductController(dependencies),
    categories: createCategoryController(dependencies),
    instagram: createInstagramController(dependencies),
    settings: createSettingsController(dependencies),
    session: {
      requestRestore,
      signOut: () => {
        services.session.signOut();
      },
    },
    confirmAccepted: (request) => {
      overlays.closeModal();
      request.onConfirm();
    },
  };
}
