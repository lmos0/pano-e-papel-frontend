import type { AdminProduct } from '../../domain/adminProduct';
import type { ProductId } from '../../domain/catalog';
import { movePost, togglePostOnSite, type MoveDirection } from '../../domain/instagram';
import type { InquiryMessage, MessageStatus } from '../../domain/messages';
import type { Cents } from '../../domain/money';
import { updateOrderStatus, type OrderStatus } from '../../domain/orders';
import type { PriceChange } from '../../domain/priceAdjustment';
import { assertNever } from '../../shared/assertNever';
import type { AdminData } from './adminData';

export type ProductAction =
  | { readonly scope: 'products'; readonly type: 'productSaved'; readonly product: AdminProduct }
  | { readonly scope: 'products'; readonly type: 'productRemoved'; readonly productId: ProductId }
  | {
      readonly scope: 'products';
      readonly type: 'productPriceChanged';
      readonly productId: ProductId;
      readonly priceCents: Cents;
    }
  | {
      readonly scope: 'products';
      readonly type: 'productVisibilityChanged';
      readonly productId: ProductId;
      readonly isActive: boolean;
    }
  | { readonly scope: 'products'; readonly type: 'pricesAdjusted'; readonly changes: readonly PriceChange[] };

export interface OrderAction {
  readonly scope: 'orders';
  readonly type: 'orderStatusUpdated';
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly trackingCode: string | null;
}

export type InstagramAction =
  | { readonly scope: 'instagram'; readonly type: 'instagramPostToggled'; readonly postId: string }
  | {
      readonly scope: 'instagram';
      readonly type: 'instagramPostMoved';
      readonly postId: string;
      readonly direction: MoveDirection;
    }
  | { readonly scope: 'instagram'; readonly type: 'instagramSynced'; readonly syncedAt: string };

export type MessageAction =
  | { readonly scope: 'messages'; readonly type: 'messageOpened'; readonly messageId: string }
  | {
      readonly scope: 'messages';
      readonly type: 'messageStatusChanged';
      readonly messageId: string;
      readonly status: MessageStatus;
    }
  | { readonly scope: 'messages'; readonly type: 'messageMarkedUnread'; readonly messageId: string }
  | {
      readonly scope: 'messages';
      readonly type: 'messageNotesChanged';
      readonly messageId: string;
      readonly notes: string;
    };

export interface ResetAction {
  readonly scope: 'demo';
  readonly type: 'dataReset';
  readonly data: AdminData;
}

export type AdminAction = ProductAction | OrderAction | InstagramAction | MessageAction | ResetAction;

function updateById<T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
  change: (item: T) => T,
): readonly T[] {
  return items.map((item) => (item.id === id ? change(item) : item));
}

/** New products go to the top of the list; existing ones are replaced in place. */
function upsertProduct(products: readonly AdminProduct[], saved: AdminProduct): readonly AdminProduct[] {
  const exists = products.some((product) => product.id === saved.id);
  if (!exists) return [saved, ...products];
  return updateById(products, saved.id, () => saved);
}

function applyPriceChanges(
  products: readonly AdminProduct[],
  changes: readonly PriceChange[],
): readonly AdminProduct[] {
  const newPrices = new Map<string, Cents>(changes.map((change) => [change.productId, change.newCents]));
  return products.map((product) => ({
    ...product,
    priceCents: newPrices.get(product.id) ?? product.priceCents,
  }));
}

function reduceProducts(products: readonly AdminProduct[], action: ProductAction): readonly AdminProduct[] {
  switch (action.type) {
    case 'productSaved':
      return upsertProduct(products, action.product);
    case 'productRemoved':
      return products.filter((product) => product.id !== action.productId);
    case 'productPriceChanged':
      return updateById(products, action.productId, (product) => ({
        ...product,
        priceCents: action.priceCents,
      }));
    case 'productVisibilityChanged':
      return updateById(products, action.productId, (product) => ({ ...product, isActive: action.isActive }));
    case 'pricesAdjusted':
      return applyPriceChanges(products, action.changes);
    default:
      return assertNever(action);
  }
}

function reduceMessages(
  messages: readonly InquiryMessage[],
  action: MessageAction,
): readonly InquiryMessage[] {
  switch (action.type) {
    case 'messageOpened':
      return updateById(messages, action.messageId, (message) => ({ ...message, isRead: true }));
    case 'messageStatusChanged':
      return updateById(messages, action.messageId, (message) => ({ ...message, status: action.status }));
    case 'messageMarkedUnread':
      return updateById(messages, action.messageId, (message) => ({ ...message, isRead: false }));
    case 'messageNotesChanged':
      return updateById(messages, action.messageId, (message) => ({
        ...message,
        internalNotes: action.notes,
      }));
    default:
      return assertNever(action);
  }
}

function reduceInstagram(state: AdminData, action: InstagramAction): AdminData {
  switch (action.type) {
    case 'instagramPostToggled': {
      // The panel checks for a full showcase before dispatching; a refused toggle changes nothing.
      const result = togglePostOnSite(state.instagramPosts, action.postId);
      return result.ok ? { ...state, instagramPosts: result.value } : state;
    }
    case 'instagramPostMoved':
      return { ...state, instagramPosts: movePost(state.instagramPosts, action.postId, action.direction) };
    case 'instagramSynced':
      return { ...state, instagramSyncedAt: action.syncedAt };
    default:
      return assertNever(action);
  }
}

export function adminReducer(state: AdminData, action: AdminAction): AdminData {
  switch (action.scope) {
    case 'demo':
      return action.data;
    case 'products':
      return { ...state, products: reduceProducts(state.products, action) };
    case 'orders':
      return {
        ...state,
        orders: updateById(state.orders, action.orderId, (order) =>
          updateOrderStatus(order, action.status, action.trackingCode),
        ),
      };
    case 'instagram':
      return reduceInstagram(state, action);
    case 'messages':
      return { ...state, messages: reduceMessages(state.messages, action) };
    default:
      return assertNever(action);
  }
}
