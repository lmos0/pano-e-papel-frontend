import { useCallback, useEffect, useState } from 'react';
import type { CustomerOrder, OrderPublicId } from '../../domain/customerOrders';
import { isAbortError, userErrorMessage } from '../../shared/errors';
import { CUSTOMER_COPY } from './customerCopy';
import type { OrderTrackingGateway } from './ports';

export type OrderState =
  | { readonly status: 'loading' }
  | { readonly status: 'unavailable' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'loaded'; readonly order: CustomerOrder };

export interface OrderController {
  readonly state: OrderState;
  /** Fetches again while the current order stays on screen (after a request is sent). */
  readonly refresh: () => void;
  /** Starts over from the loading state (after a failure). */
  readonly retry: () => void;
}

export function useOrder(
  gateway: OrderTrackingGateway,
  publicId: OrderPublicId,
  accessKey: string | null,
): OrderController {
  const [state, setState] = useState<OrderState>({ status: 'loading' });
  const [fetchCount, setFetchCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    gateway
      .fetchOrder(publicId, accessKey, controller.signal)
      .then((result) => {
        setState(result.ok ? { status: 'loaded', order: result.value } : { status: 'unavailable' });
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return; // Expected on unmount or when the order changes.
        setState({ status: 'error', message: userErrorMessage(error, CUSTOMER_COPY.orderLoadFailed) });
      });

    return () => {
      controller.abort();
    };
  }, [gateway, publicId, accessKey, fetchCount]);

  const refresh = useCallback(() => {
    setFetchCount((count) => count + 1);
  }, []);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setFetchCount((count) => count + 1);
  }, []);

  return { state, refresh, retry };
}
