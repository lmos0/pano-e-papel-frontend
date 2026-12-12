import type { OrderPublicId } from '../../domain/customerOrders';
import type { CustomerAccountGateway, OrderTrackingGateway } from '../../features/customer/ports';
import { ApiError } from '../../shared/errors';
import { err, ok, type Result } from '../../shared/result';
import { customerOrderDecoder, customerOrderListDecoder } from './customerApiDecoders';
import type { HttpClient } from './httpClient';

const UNAUTHORIZED_STATUS = 401;
const FORBIDDEN_STATUS = 403;
const NOT_FOUND_STATUS = 404;

// The key goes in a header, not in the API's URL, so it stays out of request logs.
const ACCESS_KEY_HEADER = 'X-Order-Access-Key';

type ExpectedFailures<E> = Readonly<Partial<Record<number, E>>>;

/** Turns the HTTP statuses the page expects into Result values; any other failure still rejects. */
async function expecting<T, E>(request: Promise<T>, failures: ExpectedFailures<E>): Promise<Result<T, E>> {
  try {
    return ok(await request);
  } catch (error: unknown) {
    if (!(error instanceof ApiError)) throw error;
    const failure = failures[error.status];
    if (failure === undefined) throw error;
    return err(failure);
  }
}

function orderPath(publicId: OrderPublicId): string {
  return `/orders/${encodeURIComponent(publicId)}`;
}

function accessKeyHeaders(accessKey: string | null): Readonly<Record<string, string>> {
  return accessKey === null ? {} : { [ACCESS_KEY_HEADER]: accessKey };
}

export function createHttpOrderTrackingGateway(http: HttpClient): OrderTrackingGateway {
  return {
    fetchOrder(publicId, accessKey, signal) {
      const request = http.requestJson(orderPath(publicId), customerOrderDecoder, {
        headers: accessKeyHeaders(accessKey),
        signal,
      });
      // Not found and access denied look the same to the customer: neither reveals whether the order exists.
      return expecting(request, { [FORBIDDEN_STATUS]: 'unavailable', [NOT_FOUND_STATUS]: 'unavailable' });
    },

    submitRequest(publicId, accessKey, submission, signal) {
      return http.requestVoid(`${orderPath(publicId)}/requests`, {
        method: 'POST',
        headers: accessKeyHeaders(accessKey),
        body: { kind: submission.kind, reason: submission.reason.trim() },
        signal,
      });
    },
  };
}

export function createHttpCustomerAccountGateway(http: HttpClient): CustomerAccountGateway {
  return {
    requestAccessLink(email, signal) {
      return http.requestVoid('/customer/magic-links', {
        method: 'POST',
        body: { email: email.trim() },
        signal,
      });
    },

    openSession(token, signal) {
      const request = http.requestVoid('/customer/magic-links/consume', {
        method: 'POST',
        body: { token },
        signal,
      });
      return expecting(request, { [UNAUTHORIZED_STATUS]: 'link_invalid' });
    },

    listOrders(signal) {
      const request = http.requestJson('/customer/orders', customerOrderListDecoder, { signal });
      return expecting(request, { [UNAUTHORIZED_STATUS]: 'signed_out' });
    },

    signOut(signal) {
      return http.requestVoid('/customer/logout', { method: 'POST', signal });
    },
  };
}
