import type { AdminProduct } from '../../domain/adminProduct';
import type { Category } from '../../domain/catalog';
import type { InstagramPost } from '../../domain/instagram';
import type { InquiryMessage } from '../../domain/messages';
import type { Order } from '../../domain/orders';

/** Everything the panel edits. Today it lives in the browser; later it comes from the API. */
export interface AdminData {
  readonly products: readonly AdminProduct[];
  readonly orders: readonly Order[];
  readonly messages: readonly InquiryMessage[];
  readonly instagramPosts: readonly InstagramPost[];
  readonly instagramSyncedAt: string | null;
}

export interface AdminCatalog {
  readonly categories: readonly Category[];
}
