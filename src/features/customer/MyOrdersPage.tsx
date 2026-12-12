import { CUSTOMER_COPY } from './customerCopy';
import { CustomerNotice } from './CustomerNotice';
import { CustomerOrderList } from './CustomerOrderList';
import { CustomerPageShell } from './CustomerPageShell';
import { AccessLinkForm } from './AccessLinkForm';
import type { CustomerAccountGateway, CustomerServices } from './ports';
import { useCustomerSession, type SignedOutReason } from './useCustomerSession';

const SIGNED_OUT_NOTES = {
  noSession: null,
  linkInvalid: { label: 'link expirado', text: CUSTOMER_COPY.linkInvalid },
  sessionExpired: { label: 'sessão encerrada', text: CUSTOMER_COPY.sessionExpired },
  signedOut: { label: 'até logo', text: CUSTOMER_COPY.signedOut },
} as const satisfies Record<SignedOutReason, { readonly label: string; readonly text: string } | null>;

function SignedOut({
  reason,
  account,
}: {
  readonly reason: SignedOutReason;
  readonly account: CustomerAccountGateway;
}) {
  const note = SIGNED_OUT_NOTES[reason];
  return (
    <>
      {note !== null && (
        <CustomerNotice label={note.label} role="status">
          <p>{note.text}</p>
        </CustomerNotice>
      )}
      <p className="cliente-sub">
        Informe o e-mail usado na compra. Enviamos um link de acesso que vale por 15 minutos.
      </p>
      <AccessLinkForm requestAccessLink={(email) => account.requestAccessLink(email)} />
    </>
  );
}

interface CustomerSessionViewProps {
  readonly account: CustomerAccountGateway;
  readonly accessToken: string | null;
  readonly onAccessTokenRead: () => void;
}

function CustomerSessionView({ account, accessToken, onAccessTokenRead }: CustomerSessionViewProps) {
  const { state, retry, signOut } = useCustomerSession(account, accessToken, onAccessTokenRead);

  if (state.status === 'checking') {
    return (
      <p className="cliente-carregando" role="status">
        Carregando seus pedidos…
      </p>
    );
  }
  if (state.status === 'signedOut') return <SignedOut reason={state.reason} account={account} />;
  if (state.status === 'error') {
    return (
      <CustomerNotice label="ops" role="alert">
        <p>{state.message}</p>
        <button type="button" className="btn btn-primario cliente-aviso-acao" onClick={retry}>
          {CUSTOMER_COPY.tryAgain}
        </button>
      </CustomerNotice>
    );
  }
  return <CustomerOrderList orders={state.orders} onSignOut={signOut} />;
}

interface MyOrdersPageProps {
  readonly services: CustomerServices;
  /** The token from the "link de acesso" e-mail (?token=…), if the customer came from it. */
  readonly accessToken: string | null;
  /** Removes the token from the address once it has been read, so it stays out of the history. */
  readonly onAccessTokenRead: () => void;
}

/** /meus-pedidos: every order made with the customer's e-mail (RF-23..RF-25). */
export function MyOrdersPage({ services, accessToken, onAccessTokenRead }: MyOrdersPageProps) {
  return (
    <CustomerPageShell>
      <article className="cliente-cartao">
        <span className="fita" aria-hidden="true"></span>
        <p className="card-cat">área da cliente</p>
        <h1>Meus pedidos</h1>
        {services.account === undefined ? (
          <p>{CUSTOMER_COPY.demoMode}</p>
        ) : (
          <CustomerSessionView
            account={services.account}
            accessToken={accessToken === '' ? null : accessToken}
            onAccessTokenRead={onAccessTokenRead}
          />
        )}
      </article>
    </CustomerPageShell>
  );
}
