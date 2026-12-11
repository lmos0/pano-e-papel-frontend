import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { UnexpectedStateError } from '../../shared/errors';
import { ErrorBoundary } from './ErrorBoundary';
import { installGlobalErrorReporting } from '../errorReporting';

const ROOT_ELEMENT_ID = 'root';

export function mountApp(app: ReactNode): void {
  const rootElement = document.getElementById(ROOT_ELEMENT_ID);
  if (rootElement === null) throw new UnexpectedStateError(`#${ROOT_ELEMENT_ID} is missing from the page.`);
  installGlobalErrorReporting();
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>{app}</ErrorBoundary>
    </StrictMode>,
  );
}
