import '../../styles/admin.css';
import { LoginPage } from '../../features/adminLogin/LoginPage';
import type { AdminLoginServices } from '../../features/adminLogin/ports';
import { apiConfig } from '../../infrastructure/http/apiConfig';
import { createHttpAdminLoginGateway } from '../../infrastructure/http/httpAdminAuth';
import { createHttpClient } from '../../infrastructure/http/httpClient';
import { sessionKeyValueStore } from '../../infrastructure/storage/browserStorage';
import { createBrowserAdminSession } from '../../infrastructure/storage/browserAdminSession';
import { hasSessionEnded, PANEL_PAGE_URL } from './adminPages';
import { mountApp } from './mountApp';

// Keeps the short pause of the prototype so the "Entrando…" state is visible.
const REDIRECT_DELAY_MS = 700;

const services: AdminLoginServices = {
  session: createBrowserAdminSession(sessionKeyValueStore),
  storeUrl: '/',
  goToPanel: () => {
    window.setTimeout(() => {
      window.location.assign(PANEL_PAGE_URL);
    }, REDIRECT_DELAY_MS);
  },
  ...(apiConfig.baseUrl === null
    ? {}
    : { login: createHttpAdminLoginGateway(createHttpClient(apiConfig.baseUrl)) }),
};

mountApp(<LoginPage services={services} hasSessionEnded={hasSessionEnded(window.location.search)} />);
