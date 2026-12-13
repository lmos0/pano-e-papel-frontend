import type { AdminProduct } from '../../domain/adminProduct';
import type { CustomField } from '../../domain/customFields';
import type { Order } from '../../domain/orders';
import { signedPercent, type PriceAdjustment } from '../../domain/priceAdjustment';
import type { AdminData } from '../../features/admin/adminData';
import type { AdminGateway, AdminMessagePatch, AdminProductPatch } from '../../features/admin/ports';
import { ApiError } from '../../shared/errors';
import { normalizeForSearch } from '../../shared/text';
import {
  adminCategoriesListDecoder,
  adminCategoryDecoder,
  adminInstagramPostDecoder,
  adminInstagramPostsListDecoder,
  adminMeDecoder,
  adminOrderDecoder,
  adminOrdersListDecoder,
  adminPriceAdjustmentDecoder,
  adminPriceAdjustmentsListDecoder,
  adminProductDecoder,
  adminProductsListDecoder,
  adminQuoteRequestDecoder,
  adminQuoteRequestsListDecoder,
  adminSettingsDecoder,
} from './adminApiDecoders';
import {
  adminCustomShippingMethodDecoder,
  adminShippingConfigDecoder,
  adminSyncFallbackResponseDecoder,
  buildCustomShippingMethodPayload,
  buildShippingSettingsPatchBody,
  buildSyncFallbackPayload,
} from './adminShippingApi';
import type { HttpClient } from './httpClient';
import type { R2KeyRegistry } from './r2ImageUploader';

const MAX_KEY_LENGTH = 50;

function toCustomFieldKey(field: CustomField, index: number, usedKeys: Set<string>): string {
  const source = field.key !== undefined && field.key !== '' ? field.key : field.label;
  const base =
    normalizeForSearch(source)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, MAX_KEY_LENGTH)
      .replace(/-$/, '') || `campo-${index + 1}`;
  let candidate = base;
  let suffix = 2;
  while (usedKeys.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  usedKeys.add(candidate);
  return candidate;
}

function buildSaveProductPayload(product: AdminProduct, registry: R2KeyRegistry): Record<string, unknown> {
  const usedKeys = new Set<string>();
  const images = product.photos.flatMap((photoUrl, index) => {
    const r2Key = registry.resolve(photoUrl);
    if (r2Key === null) return [];
    return [{ r2Key, alt: `${product.name} — foto ${index + 1}` }];
  });

  return {
    categoryId: product.categoryId,
    name: product.name,
    description: product.description,
    highlights: product.highlights,
    badge: product.badge,
    priceCents: product.priceCents,
    stock: product.stockUnits,
    productionDays: product.productionDays,
    packageSize: product.packageSize,
    visible: product.isActive,
    images,
    customFields: product.customFields.map((field, index) => ({
      key: toCustomFieldKey(field, index, usedKeys),
      label: field.label,
      type: field.type,
      required: field.isRequired,
      maxLength: field.type === 'select' ? null : field.maxLength,
      options: field.type === 'select' ? field.options : [],
      placeholder: field.placeholder,
    })),
  };
}

function requireOrderPublicId(order: Order): string {
  if (order.publicId !== undefined && order.publicId !== '') return order.publicId;
  throw new ApiError(400, 'MISSING_ORDER_ID', 'Identificador do pedido indisponível.');
}

function buildMessagePatchBody(patch: AdminMessagePatch): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (patch.markUnread === true) {
    body['status'] = 'new';
  } else if (patch.status !== undefined) {
    body['status'] = patch.status === 'new' ? 'read' : patch.status;
  }
  if (patch.internalNotes !== undefined) {
    body['ownerNotes'] = patch.internalNotes === '' ? null : patch.internalNotes;
  }
  return body;
}

function buildProductPatchBody(patch: AdminProductPatch): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (patch.priceCents !== undefined) body['priceCents'] = patch.priceCents;
  if (patch.isActive !== undefined) body['visible'] = patch.isActive;
  if (patch.stockUnits !== undefined) body['stock'] = patch.stockUnits;
  return body;
}

export function createHttpAdminGateway(http: HttpClient, registry: R2KeyRegistry): AdminGateway {
  return {
    fetchSessionEmail(signal) {
      return http.requestJson('/admin/me', adminMeDecoder, { signal });
    },

    async loadAll(signal): Promise<AdminData> {
      const [
        categories,
        decodedProducts,
        priceAdjustments,
        orders,
        activeMessages,
        archivedMessages,
        decodedPosts,
        shipping,
        settings,
      ] = await Promise.all([
        http.requestJson('/admin/categories', adminCategoriesListDecoder, { signal }),
        http.requestJson('/admin/products', adminProductsListDecoder, { signal }),
        http.requestJson('/admin/price-adjustments', adminPriceAdjustmentsListDecoder, { signal }),
        http.requestJson('/admin/orders', adminOrdersListDecoder, { signal }),
        http.requestJson('/admin/quote-requests?status=all', adminQuoteRequestsListDecoder, { signal }),
        http.requestJson('/admin/quote-requests?status=archived', adminQuoteRequestsListDecoder, { signal }),
        http.requestJson('/admin/instagram/posts', adminInstagramPostsListDecoder, { signal }),
        http.requestJson('/admin/shipping', adminShippingConfigDecoder, { signal }),
        http.requestJson('/admin/settings', adminSettingsDecoder, { signal }),
      ]);

      for (const entry of decodedProducts) registry.rememberMany(entry.r2KeysByUrl);
      for (const entry of decodedPosts) {
        if (entry.post.photo !== null) registry.remember(entry.post.photo, entry.r2Key);
      }

      return {
        categories,
        products: decodedProducts.map((entry) => entry.product),
        priceAdjustments,
        orders,
        messages: [...activeMessages, ...archivedMessages],
        instagramPosts: decodedPosts.map((entry) => entry.post),
        shipping,
        settings,
      };
    },

    createCategory(name) {
      return http.requestJson('/admin/categories', adminCategoryDecoder, {
        method: 'POST',
        body: { name },
      });
    },

    renameCategory(categoryId, name) {
      return http.requestJson(`/admin/categories/${encodeURIComponent(categoryId)}`, adminCategoryDecoder, {
        method: 'PATCH',
        body: { name },
      });
    },

    reorderCategories(orderedIds) {
      return http.requestJson('/admin/categories/order', adminCategoriesListDecoder, {
        method: 'PUT',
        body: { orderedIds },
      });
    },

    deleteCategory(categoryId) {
      return http.requestVoid(`/admin/categories/${encodeURIComponent(categoryId)}`, { method: 'DELETE' });
    },

    async createProduct(product) {
      const decoded = await http.requestJson('/admin/products', adminProductDecoder, {
        method: 'POST',
        body: buildSaveProductPayload(product, registry),
      });
      registry.rememberMany(decoded.r2KeysByUrl);
      return decoded.product;
    },

    async updateProduct(product) {
      const decoded = await http.requestJson(
        `/admin/products/${encodeURIComponent(product.id)}`,
        adminProductDecoder,
        {
          method: 'PUT',
          body: buildSaveProductPayload(product, registry),
        },
      );
      registry.rememberMany(decoded.r2KeysByUrl);
      return decoded.product;
    },

    async patchProduct(productId, patch) {
      const decoded = await http.requestJson(
        `/admin/products/${encodeURIComponent(productId)}`,
        adminProductDecoder,
        {
          method: 'PATCH',
          body: buildProductPatchBody(patch),
        },
      );
      registry.rememberMany(decoded.r2KeysByUrl);
      return decoded.product;
    },

    deleteProduct(productId) {
      return http.requestVoid(`/admin/products/${encodeURIComponent(productId)}`, { method: 'DELETE' });
    },

    applyPriceAdjustment(adjustment: PriceAdjustment, note: string) {
      const trimmedNote = note.trim();
      return http.requestJson('/admin/price-adjustments', adminPriceAdjustmentDecoder, {
        method: 'POST',
        body: {
          percent: signedPercent(adjustment),
          categoryId: adjustment.scope === 'all' ? null : adjustment.scope,
          rounding: adjustment.shouldRoundToNinety ? 'round_90' : 'none',
          note: trimmedNote === '' ? null : trimmedNote,
        },
      });
    },

    startProduction(order) {
      const id = encodeURIComponent(requireOrderPublicId(order));
      return http.requestJson(`/admin/orders/${id}/start-production`, adminOrderDecoder, { method: 'POST' });
    },

    createShipment(order) {
      const id = encodeURIComponent(requireOrderPublicId(order));
      return http.requestJson(`/admin/orders/${id}/shipment`, adminOrderDecoder, { method: 'POST' });
    },

    markShipped(order, trackingCode) {
      const id = encodeURIComponent(requireOrderPublicId(order));
      return http.requestJson(`/admin/orders/${id}/ship`, adminOrderDecoder, {
        method: 'POST',
        body: { trackingCode },
      });
    },

    markDelivered(order) {
      const id = encodeURIComponent(requireOrderPublicId(order));
      return http.requestJson(`/admin/orders/${id}/deliver`, adminOrderDecoder, { method: 'POST' });
    },

    decideOrderRequest(order, requestId, decision) {
      const orderId = encodeURIComponent(requireOrderPublicId(order));
      const encodedRequestId = encodeURIComponent(requestId);
      const trimmedNote = decision.ownerNote.trim();
      return http.requestJson(
        `/admin/orders/${orderId}/requests/${encodedRequestId}/decide`,
        adminOrderDecoder,
        {
          method: 'POST',
          body: {
            approved: decision.isApproved,
            restock: decision.shouldRestock,
            ownerNote: trimmedNote === '' ? null : trimmedNote,
          },
        },
      );
    },

    completeRefund(order) {
      const id = encodeURIComponent(requireOrderPublicId(order));
      return http.requestJson(`/admin/orders/${id}/complete-refund`, adminOrderDecoder, { method: 'POST' });
    },

    exportOrdersCsv() {
      return http.requestText('/admin/orders/export.csv');
    },

    openMessage(messageId) {
      return http.requestJson(
        `/admin/quote-requests/${encodeURIComponent(messageId)}`,
        adminQuoteRequestDecoder,
      );
    },

    updateMessage(messageId, patch) {
      return http.requestJson(
        `/admin/quote-requests/${encodeURIComponent(messageId)}`,
        adminQuoteRequestDecoder,
        {
          method: 'PATCH',
          body: buildMessagePatchBody(patch),
        },
      );
    },

    async createInstagramPost(draft) {
      const r2Key = registry.resolve(draft.photo);
      if (r2Key === null) {
        throw new ApiError(400, 'MISSING_PHOTO_KEY', 'Envie a foto do post antes de salvar.');
      }
      const decoded = await http.requestJson('/admin/instagram/posts', adminInstagramPostDecoder, {
        method: 'POST',
        body: { url: draft.url, r2Key, caption: draft.caption },
      });
      if (decoded.post.photo !== null) registry.remember(decoded.post.photo, decoded.r2Key);
      return decoded.post;
    },

    async updateInstagramSelection(visiblePostIds) {
      const decodedList = await http.requestJson(
        '/admin/instagram/selection',
        adminInstagramPostsListDecoder,
        {
          method: 'PUT',
          body: { visiblePostIds },
        },
      );
      for (const entry of decodedList) {
        if (entry.post.photo !== null) registry.remember(entry.post.photo, entry.r2Key);
      }
      return decodedList.map((entry) => entry.post);
    },

    deleteInstagramPost(postId) {
      return http.requestVoid(`/admin/instagram/posts/${encodeURIComponent(postId)}`, { method: 'DELETE' });
    },

    patchShippingSettings(patch) {
      return http.requestJson('/admin/shipping/settings', adminShippingConfigDecoder, {
        method: 'PATCH',
        body: buildShippingSettingsPatchBody(patch),
      });
    },

    syncFallbackTable(request, signal) {
      return http.requestJson('/admin/shipping/fallback/sync', adminSyncFallbackResponseDecoder, {
        method: 'POST',
        body: buildSyncFallbackPayload(request),
        signal,
      });
    },

    createShippingMethod(draft) {
      return http.requestJson('/admin/shipping/methods', adminCustomShippingMethodDecoder, {
        method: 'POST',
        body: buildCustomShippingMethodPayload(draft),
      });
    },

    updateShippingMethod(methodId, draft) {
      return http.requestJson(
        `/admin/shipping/methods/${encodeURIComponent(methodId)}`,
        adminCustomShippingMethodDecoder,
        {
          method: 'PUT',
          body: buildCustomShippingMethodPayload(draft),
        },
      );
    },

    toggleShippingMethod(methodId, enabled) {
      return http.requestJson(
        `/admin/shipping/methods/${encodeURIComponent(methodId)}`,
        adminCustomShippingMethodDecoder,
        {
          method: 'PATCH',
          body: { enabled },
        },
      );
    },

    deleteShippingMethod(methodId) {
      return http.requestVoid(`/admin/shipping/methods/${encodeURIComponent(methodId)}`, {
        method: 'DELETE',
      });
    },

    saveSettings(settings) {
      return http.requestJson('/admin/settings', adminSettingsDecoder, {
        method: 'PUT',
        body: {
          openOrdersLimit: settings.openOrdersLimit,
          ordersPaused: settings.isPaused,
          pausedMessage: settings.pausedMessage,
        },
      });
    },
  };
}
