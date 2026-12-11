import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const ROOT_DIRECTORY = import.meta.dirname;

// Multi-page: the store and the admin panel stay separate pages, as before the migration.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        store: resolve(ROOT_DIRECTORY, 'index.html'),
        adminLogin: resolve(ROOT_DIRECTORY, 'admin/index.html'),
        adminPanel: resolve(ROOT_DIRECTORY, 'admin/painel.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/test/setup.ts'],
    css: false,
  },
});
