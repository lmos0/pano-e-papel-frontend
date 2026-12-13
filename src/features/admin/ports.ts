import type { AdminAuthMode, PasswordChange } from '../../domain/adminAuth';
import type { AdminProduct } from '../../domain/adminProduct';
import type { Category, CategoryId, ProductId } from '../../domain/catalog';
import type { InstagramPost } from '../../domain/instagram';
import type { InquiryMessage, MessageStatus } from '../../domain/messages';
import type { Cents } from '../../domain/money';
import type { Order } from '../../domain/orders';
import type { RequestDecision } from '../../domain/orderWorkflow';
import type { PriceAdjustment, PriceAdjustmentRecord } from '../../domain/priceAdjustment';
import type {
  AdminShippingConfig,
  CustomShippingMethod,
  CustomShippingMethodDraft,
  ShippingSettingsPatch,
  SyncFallbackShippingRequest,
  SyncFallbackShippingResult,
} from '../../domain/shippingConfig';
import type { StoreSettings } from '../../domain/storeSettings';
import type { Clock } from '../../shared/clock';
import type { Result } from '../../shared/result';
import type { AdminData } from './adminData';

export interface AdminRepository {
  load(): AdminData;
  save(data: AdminData): Result<void, 'storage_full'>;
  /** Forgets every change and returns the sample data. */
  reset(): AdminData;
}

export interface AdminSession {
  currentEmail(): string | null;
  /** Ends the session, revoking it on the server when there is one. */
  signOut(): Promise<void>;
}

/** A change the backend refused for a reason the person can fix, with its message for them. */
export interface PasswordChangeRejection {
  readonly reason: 'wrongCurrentPassword' | 'invalidNewPassword';
  readonly message: string;
}

/** The signed-in account (ADMIN_AUTH_MODE=password). Absent in demo mode. */
export interface AdminAccountGateway {
  fetchAuthMode(signal: AbortSignal): Promise<AdminAuthMode>;
  /** On success the backend ends the account's other sessions and renews this one's cookie. */
  changePassword(change: PasswordChange): Promise<Result<void, PasswordChangeRejection>>;
}

export type ImageUploadScope = 'products' | 'instagram';

export interface ImageReader {
  /** Prepares or uploads a picture and returns its display URL. */
  read(file: File, scope?: ImageUploadScope): Promise<string>;
}

export interface IdGenerator {
  uniqueSuffix(): string;
}

export interface AdminProductPatch {
  readonly priceCents?: Cents;
  readonly isActive?: boolean;
  readonly stockUnits?: number;
}

export interface AdminMessagePatch {
  readonly status?: MessageStatus;
  readonly markUnread?: boolean;
  readonly internalNotes?: string;
}

export interface AdminGateway {
  fetchSessionEmail(signal?: AbortSignal): Promise<string>;
  loadAll(signal?: AbortSignal): Promise<AdminData>;

  createCategory(name: string): Promise<Category>;
  renameCategory(categoryId: CategoryId, name: string): Promise<Category>;
  reorderCategories(orderedIds: readonly CategoryId[]): Promise<readonly Category[]>;
  deleteCategory(categoryId: CategoryId): Promise<void>;

  createProduct(product: AdminProduct): Promise<AdminProduct>;
  updateProduct(product: AdminProduct): Promise<AdminProduct>;
  patchProduct(productId: ProductId, patch: AdminProductPatch): Promise<AdminProduct>;
  deleteProduct(productId: ProductId): Promise<void>;
  applyPriceAdjustment(adjustment: PriceAdjustment, note: string): Promise<PriceAdjustmentRecord>;

  startProduction(order: Order): Promise<Order>;
  createShipment(order: Order): Promise<Order>;
  markShipped(order: Order, trackingCode: string): Promise<Order>;
  markDelivered(order: Order): Promise<Order>;
  decideOrderRequest(order: Order, requestId: string, decision: RequestDecision): Promise<Order>;
  completeRefund(order: Order): Promise<Order>;
  exportOrdersCsv(): Promise<string>;

  openMessage(messageId: string): Promise<InquiryMessage>;
  updateMessage(messageId: string, patch: AdminMessagePatch): Promise<InquiryMessage>;

  createInstagramPost(draft: {
    readonly url: string;
    readonly photo: string;
    readonly caption: string;
  }): Promise<InstagramPost>;
  updateInstagramSelection(visiblePostIds: readonly string[]): Promise<readonly InstagramPost[]>;
  deleteInstagramPost(postId: string): Promise<void>;

  patchShippingSettings(patch: ShippingSettingsPatch): Promise<AdminShippingConfig>;
  syncFallbackTable(
    request: SyncFallbackShippingRequest,
    signal?: AbortSignal,
  ): Promise<SyncFallbackShippingResult>;
  createShippingMethod(draft: CustomShippingMethodDraft): Promise<CustomShippingMethod>;
  updateShippingMethod(methodId: string, draft: CustomShippingMethodDraft): Promise<CustomShippingMethod>;
  toggleShippingMethod(methodId: string, enabled: boolean): Promise<CustomShippingMethod>;
  deleteShippingMethod(methodId: string): Promise<void>;

  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
}

export interface AdminServices {
  readonly repository: AdminRepository;
  readonly gateway?: AdminGateway;
  readonly session: AdminSession;
  readonly account?: AdminAccountGateway;
  readonly imageReader: ImageReader;
  readonly idGenerator: IdGenerator;
  readonly clock: Clock;
  /** Where the "Ver a loja" links point. */
  readonly storeUrl: string;
  /** Leaves for the login page after "Sair". In production it is Cloudflare Access's /cdn-cgi/access/logout (RF-36). */
  readonly goToLogin: () => void;
}
