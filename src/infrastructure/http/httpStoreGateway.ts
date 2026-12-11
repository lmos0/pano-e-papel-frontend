import type { StoreGateway } from '../../features/store/ports';
import type { HttpClient } from './httpClient';
import {
  checkoutResultDecoder,
  publicCatalogDecoder,
  publicInstagramDecoder,
  publicOrderSummaryDecoder,
  quoteSubmittedDecoder,
  shippingQuoteDecoder,
} from './storeApiDecoders';

export function createHttpStoreGateway(http: HttpClient): StoreGateway {
  return {
    fetchCatalog(signal) {
      return http.requestJson('/catalog', publicCatalogDecoder, { signal });
    },

    fetchInstagram(signal) {
      return http.requestJson('/instagram', publicInstagramDecoder, { signal });
    },

    async submitQuoteRequest(input, signal) {
      await http.requestJson('/quote-requests', quoteSubmittedDecoder, {
        method: 'POST',
        body: {
          name: input.name,
          contact: input.contact,
          partyDate: input.partyDate,
          theme: input.theme,
          details: input.details,
          website: '',
        },
        signal,
      });
    },

    quoteShipping(input, signal) {
      return http.requestJson('/shipping/quote', shippingQuoteDecoder, {
        method: 'POST',
        body: {
          destinationCep: input.destinationCep,
          items: input.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
        signal,
      });
    },

    createCheckout(input, signal) {
      return http.requestJson('/checkout', checkoutResultDecoder, {
        method: 'POST',
        body: {
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          shippingServiceId: input.shippingServiceId,
          items: input.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            expectedUnitPriceCents: item.expectedUnitPriceCents,
            customization: item.customization,
          })),
        },
        signal,
      });
    },

    fetchOrder(publicId, accessKey, signal) {
      const encodedId = encodeURIComponent(publicId);
      const query = new URLSearchParams({ key: accessKey }).toString();
      return http.requestJson(`/orders/${encodedId}?${query}`, publicOrderSummaryDecoder, { signal });
    },
  };
}
