import '../styles/admin.css';
import { AdminPanel } from '../features/admin/AdminPanel';
import type { AdminServices } from '../features/admin/ports';
import { canvasImageReader } from '../infrastructure/images/canvasImageReader';
import { CATALOG } from '../infrastructure/seed/catalogSeed';
import { localKeyValueStore, sessionKeyValueStore } from '../infrastructure/storage/browserStorage';
import { createBrowserAdminSession } from '../infrastructure/storage/browserAdminSession';
import { createLocalAdminRepository } from '../infrastructure/storage/localAdminRepository';
import { randomIdGenerator, systemClock } from '../infrastructure/systemServices';
import { mountApp } from './mountApp';

const adminServices = {
  categories: CATALOG.categories,
  repository: createLocalAdminRepository(localKeyValueStore, CATALOG),
  session: createBrowserAdminSession(sessionKeyValueStore),
  imageReader: canvasImageReader,
  idGenerator: randomIdGenerator,
  clock: systemClock,
  storeUrl: '../index.html',
  loginUrl: 'index.html',
} satisfies AdminServices;

mountApp(<AdminPanel services={adminServices} />);
