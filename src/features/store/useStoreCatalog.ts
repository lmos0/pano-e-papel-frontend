import { useEffect, useState } from 'react';
import type { Catalog } from '../../domain/catalog';
import type { StoreAvailabilityInfo, StoreGateway, StoreInstagramPost } from './ports';

const DEFAULT_AVAILABILITY: StoreAvailabilityInfo = {
  acceptingOrders: true,
  availability: 'open',
  pausedMessage: '',
};

/**
 * Where the products on screen come from. Without a backend the bundled catalog is the real one
 * ('not_configured'); with one, it is only a placeholder until the backend answers.
 */
export type LiveCatalogStatus = 'not_configured' | 'loading' | 'loaded' | 'failed';

export interface LiveStoreData {
  readonly catalog: Catalog;
  readonly store: StoreAvailabilityInfo;
  readonly instagramPosts: readonly StoreInstagramPost[];
  readonly liveCatalogStatus: LiveCatalogStatus;
}

export function useStoreCatalog(initialCatalog: Catalog, gateway?: StoreGateway): LiveStoreData {
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog);
  const [store, setStore] = useState<StoreAvailabilityInfo>(DEFAULT_AVAILABILITY);
  const [instagramPosts, setInstagramPosts] = useState<readonly StoreInstagramPost[]>([]);
  const [liveCatalogStatus, setLiveCatalogStatus] = useState<LiveCatalogStatus>(
    gateway === undefined ? 'not_configured' : 'loading',
  );

  useEffect(() => {
    if (gateway === undefined) return;
    const controller = new AbortController();

    void Promise.allSettled([
      gateway.fetchCatalog(controller.signal),
      gateway.fetchInstagram(controller.signal),
    ]).then(([catalogResult, instagramResult]) => {
      if (controller.signal.aborted) return;
      if (catalogResult.status === 'fulfilled') {
        setCatalog(catalogResult.value.catalog);
        setStore(catalogResult.value.store);
        setLiveCatalogStatus('loaded');
      } else {
        setLiveCatalogStatus('failed');
      }
      if (instagramResult.status === 'fulfilled') {
        setInstagramPosts(instagramResult.value);
      }
    });

    return () => {
      controller.abort();
    };
  }, [gateway]);

  return { catalog, store, instagramPosts, liveCatalogStatus };
}
