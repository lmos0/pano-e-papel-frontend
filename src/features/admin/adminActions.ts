import type { AdminProduct } from '../../domain/adminProduct';
import type { Category, CategoryId, ProductId } from '../../domain/catalog';
import type { CategoryMoveDirection } from '../../domain/categories';
import type { InstagramPost, MoveDirection } from '../../domain/instagram';
import type { InquiryMessage, MessageStatus } from '../../domain/messages';
import type { Cents } from '../../domain/money';
import type { Order, OrderItem } from '../../domain/orders';
import type { PriceAdjustmentRecord } from '../../domain/priceAdjustment';
import type {
  AdminShippingConfig,
  CustomShippingMethod,
  ShippingSettingsPatch,
} from '../../domain/shippingConfig';
import type { StoreSettings } from '../../domain/storeSettings';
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
  | { readonly scope: 'products'; readonly type: 'pricesAdjusted'; readonly record: PriceAdjustmentRecord };

export type CategoryAction =
  | { readonly scope: 'categories'; readonly type: 'categoryAdded'; readonly category: Category }
  | {
      readonly scope: 'categories';
      readonly type: 'categoryRenamed';
      readonly categoryId: CategoryId;
      readonly name: string;
    }
  | {
      readonly scope: 'categories';
      readonly type: 'categoryMoved';
      readonly categoryId: CategoryId;
      readonly direction: CategoryMoveDirection;
    }
  | {
      readonly scope: 'categories';
      readonly type: 'categoriesReplaced';
      readonly categories: readonly Category[];
    }
  | { readonly scope: 'categories'; readonly type: 'categoryRemoved'; readonly categoryId: CategoryId };

/** The controller runs the transition through the domain and hands over the result. */
export interface OrderAction {
  readonly scope: 'orders';
  readonly type: 'orderUpdated';
  readonly order: Order;
  readonly restockedItems: readonly OrderItem[];
}

export type InstagramAction =
  | { readonly scope: 'instagram'; readonly type: 'instagramPostToggled'; readonly postId: string }
  | {
      readonly scope: 'instagram';
      readonly type: 'instagramPostMoved';
      readonly postId: string;
      readonly direction: MoveDirection;
    }
  | {
      readonly scope: 'instagram';
      readonly type: 'instagramPostsReplaced';
      readonly posts: readonly InstagramPost[];
    }
  | { readonly scope: 'instagram'; readonly type: 'instagramPostAdded'; readonly post: InstagramPost }
  | { readonly scope: 'instagram'; readonly type: 'instagramPostRemoved'; readonly postId: string };

export type MessageAction =
  | { readonly scope: 'messages'; readonly type: 'messageOpened'; readonly messageId: string }
  | { readonly scope: 'messages'; readonly type: 'messageUpdated'; readonly message: InquiryMessage }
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

export type ShippingAction =
  | { readonly scope: 'shipping'; readonly type: 'shippingReplaced'; readonly shipping: AdminShippingConfig }
  | {
      readonly scope: 'shipping';
      readonly type: 'shippingSettingsPatched';
      readonly patch: ShippingSettingsPatch;
      readonly updatedAt: string;
    }
  | {
      readonly scope: 'shipping';
      readonly type: 'shippingMethodSaved';
      readonly method: CustomShippingMethod;
    }
  | { readonly scope: 'shipping'; readonly type: 'shippingMethodRemoved'; readonly methodId: string };

export interface SettingsAction {
  readonly scope: 'settings';
  readonly type: 'settingsSaved';
  readonly settings: StoreSettings;
}

export interface ResetAction {
  readonly scope: 'demo';
  readonly type: 'dataReset';
  readonly data: AdminData;
}

export type AdminAction =
  | ProductAction
  | CategoryAction
  | OrderAction
  | InstagramAction
  | MessageAction
  | ShippingAction
  | SettingsAction
  | ResetAction;
