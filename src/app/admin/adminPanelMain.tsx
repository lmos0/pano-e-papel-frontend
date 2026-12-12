import '../../styles/admin.css';
import { AdminPanel } from '../../features/admin/AdminPanel';
import type { AdminServices } from '../../features/admin/ports';
import { apiConfig } from '../../infrastructure/http/apiConfig';
import { createHttpAdminGateway } from '../../infrastructure/http/httpAdminGateway';
import { createHttpClient } from '../../infrastructure/http/httpClient';
import { createR2ImageUploader, R2KeyRegistry } from '../../infrastructure/http/r2ImageUploader';
import { canvasImageReader } from '../../infrastructure/images/canvasImageReader';
import { CATALOG } from '../../infrastructure/seed/catalogSeed';
import { createBrowserAdminSession } from '../../infrastructure/storage/browserAdminSession';
import { localKeyValueStore, sessionKeyValueStore } from '../../infrastructure/storage/browserStorage';
import { createLocalAdminRepository } from '../../infrastructure/storage/localAdminRepository';
import { randomIdGenerator, systemClock } from '../../infrastructure/systemServices';
import { mountApp } from './mountApp';

function buildAdminServices(): AdminServices {
  const baseServices = {
    repository: createLocalAdminRepository(localKeyValueStore, CATALOG),
    session: createBrowserAdminSession(sessionKeyValueStore),
    idGenerator: randomIdGenerator,
    clock: systemClock,
    storeUrl: '/',
    loginUrl: 'index.html',
  };

  if (apiConfig.baseUrl === null) {
    return {
      ...baseServices,
      imageReader: canvasImageReader,
    };
  }

  const httpClient = createHttpClient(apiConfig.baseUrl);
  const r2Registry = new R2KeyRegistry();

  return {
    ...baseServices,
    gateway: createHttpAdminGateway(httpClient, r2Registry),
    imageReader: createR2ImageUploader(httpClient, r2Registry),
  };
}

mountApp(<AdminPanel services={buildAdminServices()} />);
