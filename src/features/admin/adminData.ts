import type { AdminProduct } from '../../domain/adminProduct';
import type { Category } from '../../domain/catalog';
import type { InstagramPost } from '../../domain/instagram';
import type { InquiryMessage } from '../../domain/messages';
import type { Order } from '../../domain/orders';
import type { PriceAdjustmentRecord } from '../../domain/priceAdjustment';
import type { AdminShippingConfig } from '../../domain/shippingConfig';
import type { StoreSettings } from '../../domain/storeSettings';

/** Everything the panel edits. Today it lives in the browser; later it comes from the API. */
export interface AdminData {
  /** In store menu order. */
  readonly categories: readonly Category[];
  readonly products: readonly AdminProduct[];
  /** Most recent first. */
  readonly priceAdjustments: readonly PriceAdjustmentRecord[];
  readonly orders: readonly Order[];
  readonly messages: readonly InquiryMessage[];
  readonly instagramPosts: readonly InstagramPost[];
  readonly shipping: AdminShippingConfig;
  readonly settings: StoreSettings;
}
