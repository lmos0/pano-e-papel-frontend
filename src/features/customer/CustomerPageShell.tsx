import type { ReactNode } from 'react';
import { Logo } from '../../ui/Logo';
import { MY_ORDERS_PATH, STORE_HOME_PATH } from './customerPaths';

interface CustomerPageShellProps {
  readonly children: ReactNode;
}

/** The store's header and paper background around the customer pages. */
export function CustomerPageShell({ children }: CustomerPageShellProps) {
  return (
    <>
      <header className="topo">
        <div className="topo-in">
          <Logo href={STORE_HOME_PATH} aria-label="Pano e Papel — voltar para a loja" />
          <nav className="nav cliente-nav" aria-label="Principal">
            <a href={STORE_HOME_PATH}>Loja</a>
            <a href={MY_ORDERS_PATH}>Meus pedidos</a>
          </nav>
        </div>
      </header>
      <main className="cliente">{children}</main>
    </>
  );
}
