import { useCallback, useRef, useState, type Dispatch } from 'react';
import type { AdminProduct } from '../../domain/adminProduct';
import type { ProductId } from '../../domain/catalog';
import { INSTAGRAM_SLOT_COUNT, togglePostOnSite, type MoveDirection } from '../../domain/instagram';
import {
  isEmailContact,
  type InquiryMessage,
  type MessageFilter,
  type MessageStatus,
} from '../../domain/messages';
import { formatMoney, type Cents } from '../../domain/money';
import { firstName, type Order } from '../../domain/orders';
import type { PriceChange } from '../../domain/priceAdjustment';
import { pluralize } from '../../shared/text';
import type { AdminData } from './adminData';
import type { AdminAction } from './adminReducer';
import { navigateTo } from './adminViews';
import type { ConfirmRequest } from './common/ConfirmDialog';
import type { OrderStatusUpdate } from './orders/OrderStatusForm';
import type { AdminServices } from './ports';
import { ORDER_STATUS_PRESENTATION } from './statusLabels';
import type { Overlays } from './useOverlays';

interface AdminControllerDependencies {
  readonly data: AdminData;
  readonly dispatch: Dispatch<AdminAction>;
  readonly overlays: Overlays;
  readonly services: AdminServices;
  readonly notify: (message: string) => void;
}

/** Use cases of the panel: each one updates the data (API: later a request) and tells the person what happened. */
export function useAdminController({
  data,
  dispatch,
  overlays,
  services,
  notify,
}: AdminControllerDependencies) {
  const [messageFilter, setMessageFilter] = useState<MessageFilter>('all');
  const [openMessageId, setOpenMessageId] = useState<string | null>(null);
  const openCountRef = useRef(0);
  const { openDrawer, closeDrawer, openModal, closeModal, closeMenu } = overlays;

  function nextOpenCount(): number {
    openCountRef.current += 1;
    return openCountRef.current;
  }

  function confirm(request: ConfirmRequest) {
    openModal({ kind: 'confirm', request });
  }

  function confirmAccepted(request: ConfirmRequest) {
    closeModal();
    request.onConfirm();
  }

  // ---- orders ----
  function openOrder(orderId: string) {
    openDrawer({ kind: 'order', orderId });
  }

  function submitOrderStatus(order: Order, update: OrderStatusUpdate) {
    // API: PATCH /orders/:id { status, trackingCode, notifyCustomer }
    dispatch({
      scope: 'orders',
      type: 'orderStatusUpdated',
      orderId: order.id,
      status: update.status,
      trackingCode: update.trackingCode,
    });
    const hasChanged = order.status !== update.status;
    const notice =
      update.shouldNotifyCustomer && hasChanged
        ? ` ${firstName(order.customerName)} será avisada por e-mail.`
        : '';
    notify(`Pedido ${order.id}: ${ORDER_STATUS_PRESENTATION[update.status].label}.${notice}`);
  }

  // ---- products ----
  function openProductEditor(productId: ProductId | null) {
    openDrawer({ kind: 'productEditor', productId, openCount: nextOpenCount() });
  }

  function saveProduct(product: AdminProduct, isNew: boolean) {
    // API: POST /products (new) or PUT /products/:id
    dispatch({ scope: 'products', type: 'productSaved', product });
    closeDrawer();
    notify(isNew ? `“${product.name}” foi criado.` : 'Produto salvo.');
  }

  function requestProductRemoval(product: AdminProduct) {
    confirm({
      title: `Remover “${product.name}”?`,
      text: 'O produto sai da loja e não pode ser recuperado. Se quiser só tirar do ar por um tempo, desligue “Na loja”.',
      confirmLabel: 'Remover produto',
      onConfirm: () => {
        // API: DELETE /products/:id (the backend should archive instead of deleting).
        dispatch({ scope: 'products', type: 'productRemoved', productId: product.id });
        closeDrawer();
        notify('Produto removido.');
      },
    });
  }

  function commitPrice(product: AdminProduct, priceCents: Cents | null): boolean {
    if (priceCents === null) {
      notify('O preço precisa ser maior que zero.');
      return false;
    }
    // API: PATCH /products/:id { priceCents }
    dispatch({ scope: 'products', type: 'productPriceChanged', productId: product.id, priceCents });
    notify(`Preço de “${product.name}” agora é ${formatMoney(priceCents)}.`);
    return true;
  }

  function changeVisibility(product: AdminProduct, isActive: boolean) {
    dispatch({ scope: 'products', type: 'productVisibilityChanged', productId: product.id, isActive });
    notify(isActive ? `“${product.name}” voltou para a loja.` : `“${product.name}” foi escondido da loja.`);
  }

  function openPriceAdjustment() {
    openModal({ kind: 'priceAdjustment', openCount: nextOpenCount() });
  }

  function applyPriceAdjustment(changes: readonly PriceChange[]) {
    // API: PATCH /products/prices (batch)
    dispatch({ scope: 'products', type: 'pricesAdjusted', changes });
    closeModal();
    notify(`${pluralize(changes.length, 'preço atualizado', 'preços atualizados')}.`);
  }

  // ---- instagram ----
  function toggleInstagramPost(postId: string) {
    if (!togglePostOnSite(data.instagramPosts, postId).ok) {
      notify(`O site mostra até ${INSTAGRAM_SLOT_COUNT} posts. Tire um para incluir outro.`);
      return;
    }
    // API: PUT /instagram/selection
    dispatch({ scope: 'instagram', type: 'instagramPostToggled', postId });
  }

  function moveInstagramPost(postId: string, direction: MoveDirection) {
    dispatch({ scope: 'instagram', type: 'instagramPostMoved', postId, direction });
  }

  const { clock } = services;
  const finishInstagramSync = useCallback(() => {
    dispatch({ scope: 'instagram', type: 'instagramSynced', syncedAt: clock.now().toISOString() });
    notify('Tudo certo: nenhum post novo desde a última busca.');
  }, [dispatch, clock, notify]);

  // ---- messages ----
  function openMessage(messageId: string) {
    // API: PATCH /messages/:id { isRead: true }
    dispatch({ scope: 'messages', type: 'messageOpened', messageId });
    setOpenMessageId(messageId);
  }

  function goToMessage(messageId: string) {
    openMessage(messageId);
    setMessageFilter('all');
    navigateTo('messages');
  }

  function replyToMessage(message: InquiryMessage) {
    notify(
      isEmailContact(message.contact)
        ? `Protótipo: abriria seu e-mail com a resposta para ${message.name}.`
        : `Protótipo: abriria o WhatsApp com ${message.name}.`,
    );
  }

  function changeMessageStatus(message: InquiryMessage, status: MessageStatus) {
    // API: PATCH /messages/:id { status }
    dispatch({ scope: 'messages', type: 'messageStatusChanged', messageId: message.id, status });
    if (status === 'archived') {
      setOpenMessageId(null);
      notify('Mensagem arquivada.');
      return;
    }
    if (status === 'answered') notify('Marcada como respondida.');
  }

  function markMessageUnread(message: InquiryMessage) {
    dispatch({ scope: 'messages', type: 'messageMarkedUnread', messageId: message.id });
    setOpenMessageId(null);
  }

  function changeMessageNotes(message: InquiryMessage, notes: string) {
    dispatch({ scope: 'messages', type: 'messageNotesChanged', messageId: message.id, notes });
  }

  // ---- session and demo data ----
  function requestRestore() {
    confirm({
      title: 'Restaurar os dados de exemplo?',
      text: 'Tudo o que você mudou neste protótipo (produtos, fotos, status, mensagens) volta ao estado inicial.',
      confirmLabel: 'Restaurar',
      onConfirm: () => {
        dispatch({ scope: 'demo', type: 'dataReset', data: services.repository.reset() });
        setOpenMessageId(null);
        closeMenu();
        notify('Dados de exemplo restaurados.');
      },
    });
  }

  return {
    messages: {
      filter: messageFilter,
      openMessageId,
      setFilter: setMessageFilter,
      open: openMessage,
      close: () => {
        setOpenMessageId(null);
      },
      goTo: goToMessage,
      reply: replyToMessage,
      changeStatus: changeMessageStatus,
      markUnread: markMessageUnread,
      changeNotes: changeMessageNotes,
    },
    orders: {
      open: openOrder,
      submitStatus: submitOrderStatus,
      export: () => {
        notify('Protótipo: baixaria a planilha dos pedidos filtrados.');
      },
    },
    products: {
      openEditor: openProductEditor,
      save: saveProduct,
      requestRemoval: requestProductRemoval,
      commitPrice,
      changeVisibility,
      openPriceAdjustment,
      applyPriceAdjustment,
    },
    instagram: {
      toggle: toggleInstagramPost,
      move: moveInstagramPost,
      finishSync: finishInstagramSync,
    },
    session: {
      requestRestore,
      signOut: () => {
        services.session.signOut();
      },
    },
    confirmAccepted,
  };
}

export type AdminController = ReturnType<typeof useAdminController>;
