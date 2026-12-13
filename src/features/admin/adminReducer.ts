import { restock, type AdminProduct } from '../../domain/adminProduct';
import type { Category } from '../../domain/catalog';
import { moveCategory, renameCategory } from '../../domain/categories';
import { addPost, movePost, removePost, togglePostOnSite } from '../../domain/instagram';
import type { InquiryMessage } from '../../domain/messages';
import type { Cents } from '../../domain/money';
import type { PriceChange } from '../../domain/priceAdjustment';
import {
  applyShippingSettingsPatch,
  removeCustomShippingMethod,
  upsertCustomShippingMethod,
  type AdminShippingConfig,
} from '../../domain/shippingConfig';
import { assertNever } from '../../shared/assertNever';
import type {
  AdminAction,
  CategoryAction,
  InstagramAction,
  MessageAction,
  OrderAction,
  ProductAction,
  ShippingAction,
} from './adminActions';
import type { AdminData } from './adminData';

export type { AdminAction } from './adminActions';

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

function reduceProducts(state: AdminData, action: ProductAction): AdminData {
  const { products } = state;
  switch (action.type) {
    case 'productSaved':
      return { ...state, products: upsertProduct(products, action.product) };
    case 'productRemoved':
      return { ...state, products: products.filter((product) => product.id !== action.productId) };
    case 'productPriceChanged':
      return {
        ...state,
        products: updateById(products, action.productId, (product) => ({
          ...product,
          priceCents: action.priceCents,
        })),
      };
    case 'productVisibilityChanged':
      return {
        ...state,
        products: updateById(products, action.productId, (product) => ({
          ...product,
          isActive: action.isActive,
        })),
      };
    case 'pricesAdjusted':
      return {
        ...state,
        products: applyPriceChanges(products, action.record.changes),
        priceAdjustments: [action.record, ...state.priceAdjustments],
      };
    default:
      return assertNever(action);
  }
}

function reduceCategories(categories: readonly Category[], action: CategoryAction): readonly Category[] {
  switch (action.type) {
    case 'categoryAdded':
      return [...categories, action.category];
    case 'categoryRenamed':
      return renameCategory(categories, action.categoryId, action.name);
    case 'categoryMoved':
      return moveCategory(categories, action.categoryId, action.direction);
    case 'categoriesReplaced':
      return action.categories;
    case 'categoryRemoved':
      // The controller only removes empty categories (products use ON DELETE RESTRICT).
      return categories.filter((category) => category.id !== action.categoryId);
    default:
      return assertNever(action);
  }
}

function reduceOrders(state: AdminData, action: OrderAction): AdminData {
  return {
    ...state,
    orders: updateById(state.orders, action.order.id, () => action.order),
    products: restock(state.products, action.restockedItems),
  };
}

function reduceMessages(
  messages: readonly InquiryMessage[],
  action: MessageAction,
): readonly InquiryMessage[] {
  switch (action.type) {
    case 'messageOpened':
      return updateById(messages, action.messageId, (message) => ({ ...message, isRead: true }));
    case 'messageUpdated':
      return updateById(messages, action.message.id, () => action.message);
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
    case 'instagramPostsReplaced':
      return { ...state, instagramPosts: action.posts };
    case 'instagramPostAdded': {
      // Duplicates are refused by the controller first, as with the toggle above.
      const result = addPost(state.instagramPosts, action.post);
      return result.ok ? { ...state, instagramPosts: result.value } : state;
    }
    case 'instagramPostRemoved':
      return { ...state, instagramPosts: removePost(state.instagramPosts, action.postId) };
    default:
      return assertNever(action);
  }
}

function reduceShipping(shipping: AdminShippingConfig, action: ShippingAction): AdminShippingConfig {
  switch (action.type) {
    case 'shippingReplaced':
      return action.shipping;
    case 'shippingSettingsPatched':
      return applyShippingSettingsPatch(shipping, action.patch, action.updatedAt);
    case 'shippingMethodSaved':
      return {
        ...shipping,
        customMethods: upsertCustomShippingMethod(shipping.customMethods, action.method),
        updatedAt: action.method.updatedAt,
      };
    case 'shippingMethodRemoved':
      return {
        ...shipping,
        customMethods: removeCustomShippingMethod(shipping.customMethods, action.methodId),
      };
    default:
      return assertNever(action);
  }
}

export function adminReducer(state: AdminData, action: AdminAction): AdminData {
  switch (action.scope) {
    case 'demo':
      return action.data;
    case 'products':
      return reduceProducts(state, action);
    case 'categories':
      return { ...state, categories: reduceCategories(state.categories, action) };
    case 'orders':
      return reduceOrders(state, action);
    case 'instagram':
      return reduceInstagram(state, action);
    case 'messages':
      return { ...state, messages: reduceMessages(state.messages, action) };
    case 'shipping':
      return { ...state, shipping: reduceShipping(state.shipping, action) };
    case 'settings':
      return { ...state, settings: action.settings };
    default:
      return assertNever(action);
  }
}
