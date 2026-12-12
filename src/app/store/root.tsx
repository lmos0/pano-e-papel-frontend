import { useEffect, type ReactNode } from 'react';
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  useRouteError,
  type LinksFunction,
} from 'react-router';
import '../../styles/store-components.css';
import '../../styles/store.css';
import { logger } from '../../infrastructure/logger';
import { errorName } from '../errorReporting';
import { ErrorFallback } from '../ErrorFallback';

// React Router's root module: Layout, the default App and ErrorBoundary are its required exports.

const NOT_FOUND_STATUS = 404;

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Karla:wght@400;500;600&family=Caveat:wght@500;600&family=Pinyon+Script&display=swap';

export const links: LinksFunction = () => [
  // The PNG comes first: browsers that read SVG icons pick the later SVG one.
  { rel: 'icon', href: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: FONTS_URL },
];

interface LayoutProps {
  readonly children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export default function StoreApp() {
  return <Outlet />;
}

/**
 * The body of the SPA fallback page (__spa-fallback.html), which the CDN serves for pages that
 * are not pre-rendered (/pedido/*, /meus-pedidos) until the browser renders them.
 */
export function HydrateFallback() {
  return (
    <main className="erro-geral" aria-busy="true">
      <p>Carregando…</p>
    </main>
  );
}

/** An address that does not exist is not a failure: say so and offer the way back. */
function PageNotFound() {
  return (
    <main className="erro-geral">
      <p>Não encontramos esta página.</p>
      <a className="btn btn-primario" href="/">
        Voltar para a loja
      </a>
    </main>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === NOT_FOUND_STATUS;

  useEffect(() => {
    if (isNotFound) return;
    logger.error('render_failed', { errorName: errorName(error) });
  }, [error, isNotFound]);

  if (isNotFound) return <PageNotFound />;
  return <ErrorFallback />;
}
