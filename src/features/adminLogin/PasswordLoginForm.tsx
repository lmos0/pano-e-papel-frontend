import { useId, useRef, useState, type SubmitEvent } from 'react';
import { ADMIN_PASSWORD_MAX_LENGTH } from '../../domain/adminAuth';
import { userErrorMessage } from '../../shared/errors';
import { classNames } from '../../ui/classNames';
import { PasswordField } from '../../ui/PasswordField';
import { parseCredentials, type CredentialsProblem } from './loginForm';
import type { AdminCredentials, AdminLoginGateway } from './ports';

const VALIDATION_MESSAGES = {
  email: 'Confira o e-mail para continuar.',
  password: 'Digite a sua senha para continuar.',
} as const satisfies Record<CredentialsProblem, string>;
const SIGN_IN_FALLBACK_MESSAGE = 'Não foi possível entrar agora. Tente novamente em instantes.';

/** `field` is null when the server refused the pair, without saying which one is wrong. */
interface FormError {
  readonly message: string;
  readonly field: CredentialsProblem | null;
}

interface PasswordLoginFormProps {
  readonly gateway: AdminLoginGateway;
  readonly onSignedIn: () => void;
}

/** RF-36 with ADMIN_AUTH_MODE=password: the backend checks the password and keeps the session in a cookie. */
export function PasswordLoginForm({ gateway, onSignedIn }: PasswordLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<FormError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  const isInvalid = (field: CredentialsProblem) => error?.field === field;
  const describedBy = (field: CredentialsProblem) => (isInvalid(field) ? errorId : undefined);

  async function signIn(credentials: AdminCredentials) {
    setError(null);
    setIsSubmitting(true);
    try {
      await gateway.signIn(credentials);
    } catch (signInError: unknown) {
      setIsSubmitting(false);
      setPassword('');
      setError({ message: userErrorMessage(signInError, SIGN_IN_FALLBACK_MESSAGE), field: null });
      passwordRef.current?.focus();
      return;
    }
    onSignedIn();
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const credentials = parseCredentials(email, password);
    if (!credentials.ok) {
      setError({ message: VALIDATION_MESSAGES[credentials.error], field: credentials.error });
      (credentials.error === 'email' ? emailRef : passwordRef).current?.focus();
      return;
    }
    // signIn handles its own failures.
    void signIn(credentials.value);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="login-erro" id={errorId} role="alert" hidden={error === null}>
        {error?.message ?? ''}
      </div>

      <p className="login-passo">Entre com o e-mail e a senha do ateliê.</p>
      <label className={classNames('campo', isInvalid('email') && 'invalido')}>
        <span>E-mail</span>
        <input
          ref={emailRef}
          type="email"
          name="email"
          autoComplete="username"
          required
          placeholder="voce@panoepapel.com.br"
          value={email}
          aria-invalid={isInvalid('email')}
          aria-describedby={describedBy('email')}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />
      </label>
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="current-password"
        maxLength={ADMIN_PASSWORD_MAX_LENGTH}
        placeholder="••••••••"
        inputRef={passwordRef}
        value={password}
        isInvalid={isInvalid('password')}
        describedBy={describedBy('password')}
        onChange={setPassword}
      />

      <button
        className={classNames('btn btn-primario btn-bloco', isSubmitting && 'carregando')}
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Entrando…' : 'Entrar'}
      </button>

      <p className="login-nota">Esqueceu a senha? Peça a troca para quem cuida do site.</p>
    </form>
  );
}
