import { useToast } from '../../ui/hooks/useToast';
import { Illustration } from '../../ui/illustrations/Illustration';
import { Logo } from '../../ui/Logo';
import { Toast } from '../../ui/Toast';
import { AccessCodeForm } from './AccessCodeForm';
import { PasswordLoginForm } from './PasswordLoginForm';
import type { AdminLoginServices } from './ports';
import { useLoginMode, type LoginModeController } from './useLoginMode';

function Clothesline() {
  return (
    <div className="login-varal" aria-hidden="true">
      <svg className="login-corda" viewBox="0 0 600 80" preserveAspectRatio="none">
        <path d="M-10 10 Q 300 110 610 10" fill="none" stroke="#B89D76" strokeWidth="2" />
      </svg>
      <span className="login-tag" style={{ '--x': '16%', '--y': '18px', '--r': '-6deg' }} data-ilu="estrela">
        <Illustration name="estrela" />
      </span>
      <span className="login-tag" style={{ '--x': '50%', '--y': '44px', '--r': '3deg' }} data-ilu="peixe">
        <Illustration name="peixe" />
      </span>
      <span className="login-tag" style={{ '--x': '84%', '--y': '18px', '--r': '-3deg' }} data-ilu="flor">
        <Illustration name="flor" />
      </span>
    </div>
  );
}

interface LoginFormSlotProps {
  readonly loginMode: LoginModeController;
  readonly services: AdminLoginServices;
  readonly notify: (message: string) => void;
}

function LoginFormSlot({ loginMode, services, notify }: LoginFormSlotProps) {
  const { state } = loginMode;
  if (state.status === 'loading') {
    return (
      <p className="login-passo" aria-busy="true">
        Preparando o login…
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <>
        <div className="login-erro" role="alert">
          {state.message}
        </div>
        <button className="btn btn-primario btn-bloco" type="button" onClick={loginMode.retry}>
          Tentar novamente
        </button>
      </>
    );
  }
  // The password mode only comes from the API, so its gateway is always there.
  if (state.mode === 'password' && services.login !== undefined) {
    return <PasswordLoginForm gateway={services.login} onSignedIn={services.goToPanel} />;
  }
  return <AccessCodeForm session={services.session} onSignedIn={services.goToPanel} notify={notify} />;
}

interface LoginPageProps {
  readonly services: AdminLoginServices;
  /** The panel sent the person back here because the session ended. */
  readonly hasSessionEnded?: boolean;
}

/** RF-36: the panel's login, by e-mailed code (Cloudflare Access) or by password, as the backend says. */
export function LoginPage({ services, hasSessionEnded = false }: LoginPageProps) {
  const toast = useToast();
  const loginMode = useLoginMode(services.login);

  return (
    <div className="pagina-login">
      <main className="login">
        <Clothesline />

        <div className="login-cartao">
          <span className="fita" aria-hidden="true"></span>
          <Logo href={services.storeUrl} aria-label="Voltar para a loja" />
          <p className="mao login-ola">bem-vinda de volta ♡</p>
          <h1>Painel do ateliê</h1>

          {hasSessionEnded && (
            <p className="login-passo" role="status">
              Sua sessão terminou. Entre de novo para continuar.
            </p>
          )}

          <LoginFormSlot loginMode={loginMode} services={services} notify={toast.show} />
        </div>

        <p className="login-rodape">
          <a href={services.storeUrl}>← voltar para a loja</a>
        </p>
      </main>

      <Toast message={toast.message} isVisible={toast.isVisible} />
    </div>
  );
}
