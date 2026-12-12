import { useEffect, useRef, useState } from 'react';
import type { CustomerOrder } from '../../domain/customerOrders';
import { userErrorMessage } from '../../shared/errors';
import { CUSTOMER_COPY } from './customerCopy';
import type { CustomerAccountGateway } from './ports';

/** Why the e-mail form is on screen, which decides the note above it. */
export type SignedOutReason = 'noSession' | 'linkInvalid' | 'sessionExpired' | 'signedOut';

export type CustomerSessionState =
  | { readonly status: 'checking' }
  | { readonly status: 'signedOut'; readonly reason: SignedOutReason }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'signedIn'; readonly orders: readonly CustomerOrder[] };

export interface CustomerSessionController {
  readonly state: CustomerSessionState;
  readonly retry: () => void;
  /** Rejects when the API could not end the session; the list stays on screen. */
  readonly signOut: () => Promise<void>;
}

/** Opens the session with the e-mail's token, if there is one, then lists the orders. */
async function openSessionAndList(
  account: CustomerAccountGateway,
  token: string | null,
): Promise<CustomerSessionState> {
  if (token !== null) {
    const opened = await account.openSession(token);
    if (!opened.ok) return { status: 'signedOut', reason: 'linkInvalid' };
  }
  const listed = await account.listOrders();
  if (listed.ok) return { status: 'signedIn', orders: listed.value };
  return { status: 'signedOut', reason: token === null ? 'noSession' : 'sessionExpired' };
}

function failedState(error: unknown): CustomerSessionState {
  return { status: 'error', message: userErrorMessage(error, CUSTOMER_COPY.ordersLoadFailed) };
}

export function useCustomerSession(
  account: CustomerAccountGateway,
  initialToken: string | null,
  onTokenRead: () => void,
): CustomerSessionController {
  const [state, setState] = useState<CustomerSessionState>({ status: 'checking' });
  // The token is single-use: kept from the first render, then removed from the address.
  const [token] = useState(initialToken);
  // Strict Mode runs effects twice; consuming the token a second time would fail as "already used".
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    if (token !== null) onTokenRead();

    // Not aborted on unmount: the token is spent as soon as the API receives it, so the answer is kept.
    openSessionAndList(account, token).then(setState, (error: unknown) => {
      setState(failedState(error));
    });
  }, [account, token, onTokenRead]);

  function retry() {
    setState({ status: 'checking' });
    openSessionAndList(account, null).then(setState, (error: unknown) => {
      setState(failedState(error));
    });
  }

  async function signOut(): Promise<void> {
    await account.signOut();
    setState({ status: 'signedOut', reason: 'signedOut' });
  }

  return { state, retry, signOut };
}
