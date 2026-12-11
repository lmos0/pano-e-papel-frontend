import type { BrazilianUf } from '../../domain/brazilianUf';
import type { Cart } from '../../domain/cart';
import type { Catalog, ProductId } from '../../domain/catalog';
import type { Cents } from '../../domain/money';
import type { StoreAvailability } from '../../domain/storeSettings';

export interface CartRepository {
  load(): Cart;
  save(cart: Cart): void;
}

export interface StoreAvailabilityInfo {
  readonly acceptingOrders: boolean;
  readonly availability: StoreAvailability;
  readonly pausedMessage: string;
}

export interface StoreCatalogSnapshot {
  readonly store: StoreAvailabilityInfo;
  readonly catalog: Catalog;
}

export interface StoreInstagramPost {
  readonly id: string;
  readonly url: string;
  readonly imageUrl: string;
  readonly caption: string;
}

export interface QuoteRequestSubmission {
  readonly name: string;
  readonly contact: string;
  readonly partyDate: string | null;
  readonly theme: string | null;
  readonly details: string;
}

export interface ShippingQuoteItem {
  readonly productId: ProductId;
  readonly quantity: number;
}

export interface ShippingQuoteRequest {
  readonly destinationCep: string;
  readonly items: readonly ShippingQuoteItem[];
}

export interface ShippingOption {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly companyName: string;
  readonly priceCents: Cents;
  readonly carrierDays: number;
  readonly productionDays: number;
  readonly totalBusinessDays: number;
  readonly estimatedDeliveryDate: string;
  readonly source: 'melhor_envio' | 'fallback_table';
}

export interface ShippingQuoteResult {
  readonly destinationCep: string;
  readonly productionDays: number;
  readonly options: readonly ShippingOption[];
}

export interface CheckoutAddress {
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement: string | null;
  readonly district: string;
  readonly city: string;
  readonly uf: string;
}

export interface CheckoutItemSubmission {
  readonly productId: ProductId;
  readonly quantity: number;
  readonly expectedUnitPriceCents: Cents;
  readonly customization: Readonly<Record<string, string>>;
}

export interface CheckoutSubmission {
  readonly customerName: string;
  readonly customerEmail: string;
  readonly customerPhone: string | null;
  readonly shippingAddress: CheckoutAddress;
  readonly shippingServiceId: string;
  readonly items: readonly CheckoutItemSubmission[];
}

export interface CheckoutResult {
  readonly publicId: string;
  readonly number: number;
  readonly accessKey: string;
  readonly checkoutUrl: string;
  readonly expiresAt: string;
  readonly subtotalCents: Cents;
  readonly shippingCents: Cents;
  readonly totalCents: Cents;
}

export interface PublicOrderSummary {
  readonly publicId: string;
  readonly number: number;
  readonly status: string;
  readonly totalCents: Cents;
  readonly trackingCode: string | null;
  readonly shipBy: string | null;
}

export interface StoreGateway {
  fetchCatalog(signal?: AbortSignal): Promise<StoreCatalogSnapshot>;
  fetchInstagram(signal?: AbortSignal): Promise<readonly StoreInstagramPost[]>;
  submitQuoteRequest(input: QuoteRequestSubmission, signal?: AbortSignal): Promise<void>;
  quoteShipping(input: ShippingQuoteRequest, signal?: AbortSignal): Promise<ShippingQuoteResult>;
  createCheckout(input: CheckoutSubmission, signal?: AbortSignal): Promise<CheckoutResult>;
  fetchOrder(publicId: string, accessKey: string, signal?: AbortSignal): Promise<PublicOrderSummary>;
}

/** What a CEP determines about an address. The number and complement always come from the customer. */
export interface AddressSuggestion {
  /** Empty for CEPs that cover a whole town. */
  readonly street: string;
  /** Empty for CEPs that cover a whole town. */
  readonly district: string;
  readonly city: string;
  readonly uf: BrazilianUf;
}

export interface AddressLookup {
  /** Resolves null when the CEP does not exist. */
  findByCep(cepDigits: string, signal?: AbortSignal): Promise<AddressSuggestion | null>;
}

export interface StoreServices {
  readonly catalog: Catalog;
  readonly cartRepository: CartRepository;
  readonly gateway?: StoreGateway;
  /** Optional: without it the customer types the whole address. */
  readonly addressLookup?: AddressLookup;
}
