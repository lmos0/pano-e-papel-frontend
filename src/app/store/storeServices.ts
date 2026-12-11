import type { StoreServices } from '../../features/store/ports';
import { apiConfig } from '../../infrastructure/http/apiConfig';
import { createHttpClient } from '../../infrastructure/http/httpClient';
import { createHttpStoreGateway } from '../../infrastructure/http/httpStoreGateway';
import { createViaCepAddressLookup } from '../../infrastructure/http/viaCepAddressLookup';
import { CATALOG } from '../../infrastructure/seed/catalogSeed';
import { localKeyValueStore } from '../../infrastructure/storage/browserStorage';
import { createLocalCartRepository } from '../../infrastructure/storage/localCartRepository';

const storeGateway =
  apiConfig.baseUrl === null ? undefined : createHttpStoreGateway(createHttpClient(apiConfig.baseUrl));

export const storeServices: StoreServices = {
  catalog: CATALOG,
  cartRepository: createLocalCartRepository(localKeyValueStore),
  addressLookup: createViaCepAddressLookup(),
  ...(storeGateway !== undefined ? { gateway: storeGateway } : {}),
};
