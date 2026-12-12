import type { CustomerServices } from '../../features/customer/ports';
import { browserClipboard } from '../../infrastructure/browserClipboard';
import { apiConfig } from '../../infrastructure/http/apiConfig';
import { createHttpClient } from '../../infrastructure/http/httpClient';
import {
  createHttpCustomerAccountGateway,
  createHttpOrderTrackingGateway,
} from '../../infrastructure/http/httpCustomerGateway';

const http = apiConfig.baseUrl === null ? null : createHttpClient(apiConfig.baseUrl);

/** The customer pages' services; without an API (demo mode) only the clipboard is there. */
export const customerServices: CustomerServices =
  http === null
    ? { clipboard: browserClipboard }
    : {
        orders: createHttpOrderTrackingGateway(http),
        account: createHttpCustomerAccountGateway(http),
        clipboard: browserClipboard,
      };
