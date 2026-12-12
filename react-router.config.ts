import type { Config } from '@react-router/dev/config';

// The store is static: every page is pre-rendered into HTML at build time and served by the
// CDN, so browsing never depends on the API (RNF-01, RNF-08). There is no server at runtime.
export default {
  appDirectory: 'src/app/store',
  buildDirectory: 'dist',
  ssr: false,
  prerender: ['/'],
  // New project: adopt React Router v8 behavior now instead of migrating later.
  future: {
    v8_middleware: true,
    v8_splitRouteModules: true,
    v8_viteEnvironmentApi: true,
    v8_passThroughRequests: true,
    v8_trailingSlashAwareDataRequests: true,
  },
} satisfies Config;
