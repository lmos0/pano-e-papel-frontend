import '../../styles/admin.css';
import { LoginPage } from '../../features/adminLogin/LoginPage';
import { sessionKeyValueStore } from '../../infrastructure/storage/browserStorage';
import { createBrowserAdminSession } from '../../infrastructure/storage/browserAdminSession';
import { mountApp } from './mountApp';

// Keeps the short pause of the prototype so the "Entrando…" state is visible.
const REDIRECT_DELAY_MS = 700;

mountApp(
  <LoginPage
    services={{
      session: createBrowserAdminSession(sessionKeyValueStore),
      storeUrl: '/',
      goToPanel: () => {
        window.setTimeout(() => {
          window.location.assign('painel.html');
        }, REDIRECT_DELAY_MS);
      },
    }}
  />,
);
