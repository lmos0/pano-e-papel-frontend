import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type Dispatch } from 'react';
import { DEFAULT_ADMIN_SHIPPING_CONFIG } from '../../domain/shippingConfig';
import { DEFAULT_STORE_SETTINGS } from '../../domain/storeSettings';
import { isAbortError, userErrorMessage } from '../../shared/errors';
import { useBackgroundRefresh } from '../../ui/hooks/useBackgroundRefresh';
import type { AdminData } from './adminData';
import { adminReducer, type AdminAction } from './adminReducer';
import type { AdminGateway, AdminRepository } from './ports';

const EMPTY_ADMIN_DATA: AdminData = {
  categories: [],
  products: [],
  priceAdjustments: [],
  orders: [],
  messages: [],
  instagramPosts: [],
  shipping: DEFAULT_ADMIN_SHIPPING_CONFIG,
  settings: DEFAULT_STORE_SETTINGS,
};

export type AdminLoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready' }
  | { readonly status: 'error'; readonly message: string };

export interface AdminDataController {
  readonly data: AdminData;
  readonly dispatch: Dispatch<AdminAction>;
  readonly loadState: AdminLoadState;
  readonly reload: () => void;
}

const LOAD_ERROR_FALLBACK =
  'Não foi possível carregar os dados do painel agora. Tente novamente em instantes.';
/** Picks up what changes on the server by itself, such as an order paid while the panel is open. */
export const BACKGROUND_REFRESH_INTERVAL_MS = 60_000;

/** Holds the panel's data and keeps the repository or remote API in sync. */
export function useAdminData(
  repository: AdminRepository,
  onStorageFull: () => void,
  gateway?: AdminGateway,
): AdminDataController {
  const isRemote = gateway !== undefined;
  const [data, applyAction] = useReducer(adminReducer, undefined, () =>
    isRemote ? EMPTY_ADMIN_DATA : repository.load(),
  );
  // Counts the panel's own changes, so a background refresh that started before one can be discarded.
  const revisionRef = useRef(0);
  const dispatch = useCallback((action: AdminAction) => {
    revisionRef.current += 1;
    applyAction(action);
  }, []);
  const [loadState, setLoadState] = useState<AdminLoadState>(() =>
    isRemote ? { status: 'loading' } : { status: 'ready' },
  );
  const [reloadCount, setReloadCount] = useState(0);

  const reload = useCallback(() => {
    if (!isRemote) return;
    setLoadState({ status: 'loading' });
    setReloadCount((count) => count + 1);
  }, [isRemote]);

  useEffect(() => {
    if (gateway === undefined) return;
    const controller = new AbortController();

    gateway
      .loadAll(controller.signal)
      .then((loaded) => {
        if (controller.signal.aborted) return;
        applyAction({ scope: 'demo', type: 'dataReset', data: loaded });
        setLoadState({ status: 'ready' });
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || controller.signal.aborted) return;
        setLoadState({ status: 'error', message: userErrorMessage(error, LOAD_ERROR_FALLBACK) });
      });

    return () => {
      controller.abort();
    };
  }, [gateway, reloadCount]);

  const refreshInBackground = useMemo(() => {
    if (gateway === undefined) return undefined;
    return async (signal: AbortSignal) => {
      const revisionAtStart = revisionRef.current;
      try {
        const loaded = await gateway.loadAll(signal);
        // A change saved meanwhile may be missing from this snapshot: the next refresh brings it.
        if (signal.aborted || revisionRef.current !== revisionAtStart) return;
        applyAction({ scope: 'demo', type: 'dataReset', data: loaded });
        setLoadState({ status: 'ready' });
      } catch {
        // Silent on purpose: the panel keeps what it shows, and the next refresh tries again.
      }
    };
  }, [gateway]);

  useBackgroundRefresh(refreshInBackground, BACKGROUND_REFRESH_INTERVAL_MS);

  useEffect(() => {
    if (isRemote) return;
    const result = repository.save(data);
    if (!result.ok) onStorageFull();
  }, [isRemote, repository, data, onStorageFull]);

  return { data, dispatch, loadState, reload };
}
