import type { CustomerOrder, OrderPublicId } from '../../domain/customerOrders';
import type { OrderRequestKind } from '../../domain/orders';
import type { Result } from '../../shared/result';

// Expected outcomes come back as Result values; anything else (network down, server error)
// rejects, and the page shows a generic message with a way to try again.

/** The order does not exist, or neither the key nor the session gives access to it. */
export type OrderLookupFailure = 'unavailable';

/** The access link expired or was already used. */
export type AccessLinkFailure = 'link_invalid';

/** There is no session, or it expired. */
export type CustomerSessionFailure = 'signed_out';

export interface OrderRequestSubmission {
  readonly kind: OrderRequestKind;
  readonly reason: string;
}

export interface OrderTrackingGateway {
  /** Without an access key, the customer's session (if any) decides. */
  fetchOrder(
    publicId: OrderPublicId,
    accessKey: string | null,
    signal?: AbortSignal,
  ): Promise<Result<CustomerOrder, OrderLookupFailure>>;
  submitRequest(
    publicId: OrderPublicId,
    accessKey: string | null,
    request: OrderRequestSubmission,
    signal?: AbortSignal,
  ): Promise<void>;
}

export interface CustomerAccountGateway {
  /** The answer is the same whether or not the e-mail has orders (RF-25). */
  requestAccessLink(email: string, signal?: AbortSignal): Promise<void>;
  /** Consumes the one-time token from the e-mail and opens the session (an HttpOnly cookie). */
  openSession(token: string, signal?: AbortSignal): Promise<Result<void, AccessLinkFailure>>;
  listOrders(signal?: AbortSignal): Promise<Result<readonly CustomerOrder[], CustomerSessionFailure>>;
  signOut(signal?: AbortSignal): Promise<void>;
}

export interface ClipboardWriter {
  writeText(text: string): Promise<void>;
}

export interface CustomerServices {
  /** Absent in demo mode (no API configured): the pages say so instead of failing. */
  readonly orders?: OrderTrackingGateway;
  readonly account?: CustomerAccountGateway;
  readonly clipboard: ClipboardWriter;
}
