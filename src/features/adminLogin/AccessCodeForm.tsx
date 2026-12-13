import { useRef, useState, type SubmitEvent } from 'react';
import { classNames } from '../../ui/classNames';
import { LOGIN_CODE_LENGTH, normalizeLoginCode, normalizeLoginEmail } from './loginForm';
import type { SessionStarter } from './ports';

const EMAIL_ERROR_MESSAGE = 'Confira o e-mail para continuar.';
const CODE_ERROR_MESSAGE = `Digite os ${LOGIN_CODE_LENGTH} números do código que chegou no seu e-mail.`;

type LoginStep = { readonly kind: 'email' } | { readonly kind: 'code'; readonly email: string };

interface AccessCodeFormProps {
  readonly session: SessionStarter;
  readonly onSignedIn: () => void;
  readonly notify: (message: string) => void;
}

/**
 * RF-36: only authorized e-mails get in, with a one-time code sent by e-mail. In production this
 * screen is Cloudflare Access's login page with the studio's look; the prototype imitates its two steps.
 */
export function AccessCodeForm({ session, onSignedIn, notify }: AccessCodeFormProps) {
  const [step, setStep] = useState<LoginStep>({ kind: 'email' });
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  function handleEmailSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeLoginEmail(email);
    if (normalized === null) {
      setError(EMAIL_ERROR_MESSAGE);
      emailRef.current?.focus();
      return;
    }
    setError(null);
    setStep({ kind: 'code', email: normalized });
    // The code field only exists after this render.
    requestAnimationFrame(() => codeRef.current?.focus());
  }

  function handleCodeSubmit(event: SubmitEvent<HTMLFormElement>, signInEmail: string) {
    event.preventDefault();
    if (isSubmitting) return;
    if (normalizeLoginCode(code) === null) {
      setError(CODE_ERROR_MESSAGE);
      codeRef.current?.focus();
      return;
    }
    setError(null);
    setIsSubmitting(true);
    session.signIn(signInEmail);
    onSignedIn();
  }

  function restartWithAnotherEmail() {
    setStep({ kind: 'email' });
    setCode('');
    setError(null);
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        if (step.kind === 'email') handleEmailSubmit(event);
        else handleCodeSubmit(event, step.email);
      }}
    >
      <div className="login-erro" role="alert" hidden={error === null}>
        {error ?? ''}
      </div>

      {step.kind === 'email' ? (
        <>
          <p className="login-passo">Entre com o e-mail do ateliê. Enviaremos um código de acesso.</p>
          <label className={classNames('campo', error !== null && 'invalido')}>
            <span>E-mail</span>
            <input
              ref={emailRef}
              type="email"
              name="email"
              autoComplete="username"
              required
              placeholder="voce@panoepapel.com.br"
              value={email}
              aria-invalid={error !== null}
              onChange={(event) => {
                setEmail(event.target.value);
              }}
            />
          </label>
          <button className="btn btn-primario btn-bloco" type="submit">
            Enviar código
          </button>
        </>
      ) : (
        <>
          <p className="login-passo">
            Se <strong>{step.email}</strong> tiver acesso ao painel, um código de {LOGIN_CODE_LENGTH} números
            chega em instantes.
          </p>
          <label className={classNames('campo', error !== null && 'invalido')}>
            <span>Código de acesso</span>
            <input
              ref={codeRef}
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              placeholder="000000"
              value={code}
              aria-invalid={error !== null}
              onChange={(event) => {
                setCode(event.target.value);
              }}
            />
          </label>
          <button
            className={classNames('btn btn-primario btn-bloco', isSubmitting && 'carregando')}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </button>
          <div className="login-linha">
            <button type="button" className="link" onClick={restartWithAnotherEmail}>
              Usar outro e-mail
            </button>
            <button
              type="button"
              className="link"
              onClick={() => {
                notify('Enviamos um novo código. Ele vale por alguns minutos.');
              }}
            >
              Reenviar código
            </button>
          </div>
        </>
      )}

      <p className="login-nota">
        Protótipo: qualquer e-mail recebe acesso e qualquer código de {LOGIN_CODE_LENGTH} números vale.
      </p>
    </form>
  );
}
