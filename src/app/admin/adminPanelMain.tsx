import '../../styles/admin.css';
import { AdminPanel } from '../../features/admin/AdminPanel';
import type { AdminServices } from '../../features/admin/ports';
import { apiConfig } from '../../infrastructure/http/apiConfig';
import {
  createHttpAdminAccountGateway,
  createHttpAdminSession,
} from '../../infrastructure/http/httpAdminAuth';
import { createHttpAdminGateway } from '../../infrastructure/http/httpAdminGateway';
import { createHttpClient } from '../../infrastructure/http/httpClient';
import { createR2ImageUploader, R2KeyRegistry } from '../../infrastructure/http/r2ImageUploader';
import { withUnauthorizedHandler } from '../../infrastructure/http/unauthorizedHandler';
import { canvasImageReader } from '../../infrastructure/images/canvasImageReader';
import { logger } from '../../infrastructure/logger';
import { CATALOG } from '../../infrastructure/seed/catalogSeed';
import { createBrowserAdminSession } from '../../infrastructure/storage/browserAdminSession';
import { localKeyValueStore, sessionKeyValueStore } from '../../infrastructure/storage/browserStorage';
import { createLocalAdminRepository } from '../../infrastructure/storage/localAdminRepository';
import { randomIdGenerator, systemClock } from '../../infrastructure/systemServices';
import { LOGIN_PAGE_URL, loginPageAfterSessionEnded } from './adminPages';
import { mountApp } from './mountApp';

function buildAdminServices(): AdminServices {
  const baseServices = {
    repository: createLocalAdminRepository(localKeyValueStore, CATALOG),
    idGenerator: randomIdGenerator,
    clock: systemClock,
    storeUrl: '/',
    goToLogin: () => {
      window.location.assign(LOGIN_PAGE_URL);
    },
  };

  if (apiConfig.baseUrl === null) {
    logger.info('admin_demo_mode_active', {
      hint: 'VITE_API_URL is not configured; panel is running with local browser storage.',
    });
    return {
      ...baseServices,
      session: createBrowserAdminSession(sessionKeyValueStore),
      imageReader: canvasImageReader,
    };
  }

  // A 401 means the session is missing, expired or revoked: only a new login fixes it.
  const httpClient = withUnauthorizedHandler(createHttpClient(apiConfig.baseUrl), () => {
    window.location.assign(loginPageAfterSessionEnded());
  });
  const r2Registry = new R2KeyRegistry();

  return {
    ...baseServices,
    session: createHttpAdminSession(httpClient),
    account: createHttpAdminAccountGateway(httpClient),
    gateway: createHttpAdminGateway(httpClient, r2Registry),
    imageReader: createR2ImageUploader(httpClient, r2Registry),
  };
}

mountApp(<AdminPanel services={buildAdminServices()} />);
