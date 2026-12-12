import type { Plugin } from 'vite';

// Local development mirrors the published site: the store at "/" and the admin panel at
// "/admin/". They are separate builds (RNF-17), so each runs its own dev server, and each
// server sends the other's pages to the right port.
export const STORE_DEV_PORT = 5173;
export const ADMIN_DEV_PORT = 5174;

const STORE_DEV_ORIGIN = `http://localhost:${String(STORE_DEV_PORT)}`;
const ADMIN_DEV_ORIGIN = `http://localhost:${String(ADMIN_DEV_PORT)}`;
const ADMIN_PATH_PATTERN = /^\/admin(\/|\?|$)/;
// "/admin" without the slash: the dev server only serves admin/index.html for "/admin/".
const ADMIN_WITHOUT_SLASH_PATTERN = /^\/admin(\?|$)/;
const STORE_HOME_PATH_PATTERN = /^\/(index\.html)?(\?|$)/;
const REDIRECT_STATUS = 302;

/** Where a request should go instead, or null to let the server answer it. */
type RedirectTarget = (path: string) => string | null;

function redirectInDev(name: string, targetFor: RedirectTarget): Plugin {
  return {
    name,
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const target = targetFor(request.url ?? '/');
        if (target === null) {
          next();
          return;
        }
        response.statusCode = REDIRECT_STATUS;
        response.setHeader('Location', target);
        response.end();
      });
    },
  };
}

function withAdminSlash(path: string): string {
  return path.replace(ADMIN_WITHOUT_SLASH_PATTERN, '/admin/$1');
}

/** On the store's dev server, /admin/… goes to the admin panel's server. */
export function sendAdminToItsServer(): Plugin {
  return redirectInDev('send-admin-to-its-server', (path) =>
    ADMIN_PATH_PATTERN.test(path) ? new URL(withAdminSlash(path), ADMIN_DEV_ORIGIN).href : null,
  );
}

/**
 * On the admin panel's dev server: the home page (the "Ver loja" link) goes to the store's
 * server, and "/admin" gets its trailing slash.
 */
export function sendStoreToItsServer(): Plugin {
  return redirectInDev('send-store-to-its-server', (path) => {
    if (STORE_HOME_PATH_PATTERN.test(path)) return new URL(path, STORE_DEV_ORIGIN).href;
    return ADMIN_WITHOUT_SLASH_PATTERN.test(path) ? withAdminSlash(path) : null;
  });
}

/** Store pages rendered only in the browser; the CDN answers them with the SPA fallback (public/_redirects). */
const CLIENT_RENDERED_PATH_PATTERN = /^\/(pedido\/[^/?]+|meus-pedidos\/?)(\?|$)/;
const SPA_FALLBACK_PATH = '/__spa-fallback.html';

/**
 * `npm run preview` serves dist/client like the CDN does: the client-rendered pages get the SPA
 * fallback instead of the pre-rendered home page.
 */
export function serveSpaFallbackInPreview(): Plugin {
  return {
    name: 'serve-spa-fallback-in-preview',
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        if (CLIENT_RENDERED_PATH_PATTERN.test(request.url ?? '/')) request.url = SPA_FALLBACK_PATH;
        next();
      });
    },
  };
}
