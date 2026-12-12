import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { sendAdminToItsServer, STORE_DEV_PORT } from './dev-servers.config';

// The store, pre-rendered by React Router (see react-router.config.ts).
// The admin panel is a separate build: vite.admin.config.ts.
export default defineConfig({
  plugins: [sendAdminToItsServer(), reactRouter()],
  server: { port: STORE_DEV_PORT, strictPort: true },
  clearScreen: false,
});
