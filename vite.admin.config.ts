import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { ADMIN_DEV_PORT, sendStoreToItsServer, serveSpaFallbackInPreview } from './dev-servers.config';

const ROOT_DIRECTORY = import.meta.dirname;

// The admin panel is its own build (RNF-17), so none of its code reaches the store's bundles.
// It runs after the store build and writes next to it, under /admin/.
export default defineConfig({
  plugins: [react(), sendStoreToItsServer(), serveSpaFallbackInPreview()],
  server: { port: ADMIN_DEV_PORT, strictPort: true },
  clearScreen: false,
  build: {
    outDir: 'dist/client',
    emptyOutDir: false,
    assetsDir: 'admin/assets',
    rollupOptions: {
      input: {
        adminLogin: resolve(ROOT_DIRECTORY, 'admin/index.html'),
        adminPanel: resolve(ROOT_DIRECTORY, 'admin/painel.html'),
      },
    },
  },
});
