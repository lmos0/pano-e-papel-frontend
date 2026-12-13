import { useCallback, useEffect, useState } from 'react';
import type { AdminAuthMode } from '../../domain/adminAuth';
import { isAbortError, userErrorMessage } from '../../shared/errors';
import type { AdminLoginGateway } from './ports';

export type LoginModeState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'ready'; readonly mode: AdminAuthMode };

export interface LoginModeController {
  readonly state: LoginModeState;
  readonly retry: () => void;
}

const MODE_ERROR_FALLBACK = 'Não foi possível abrir o login agora. Tente novamente em instantes.';
/** Without an API the page imitates Cloudflare Access, which is also the backend's default. */
const DEMO_MODE: AdminAuthMode = 'cloudflare_access';

/** Asks the backend which login the panel uses: the e-mailed code (Cloudflare Access) or a password. */
export function useLoginMode(gateway: AdminLoginGateway | undefined): LoginModeController {
  const [state, setState] = useState<LoginModeState>(() =>
    gateway === undefined ? { status: 'ready', mode: DEMO_MODE } : { status: 'loading' },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (gateway === undefined) return;
    const controller = new AbortController();

    gateway
      .fetchMode(controller.signal)
      .then((mode) => {
        if (!controller.signal.aborted) setState({ status: 'ready', mode });
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || controller.signal.aborted) return;
        setState({ status: 'error', message: userErrorMessage(error, MODE_ERROR_FALLBACK) });
      });

    return () => {
      controller.abort();
    };
  }, [gateway, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
