import { useRef, useState, type SubmitEvent } from 'react';
import { classNames } from '../../ui/classNames';
import { useToast } from '../../ui/hooks/useToast';
import { Illustration } from '../../ui/illustrations/Illustration';
import { Logo } from '../../ui/Logo';
import { Toast } from '../../ui/Toast';
import { validateLogin, type LoginField } from './loginForm';
import type { AdminLoginServices } from './ports';

const LOGIN_ERROR_MESSAGE = 'Confira o e-mail e a senha para continuar.';

interface LoginPageProps {
  readonly services: AdminLoginServices;
}

export function LoginPage({ services }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [invalidFields, setInvalidFields] = useState<readonly LoginField[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const fieldRefs = { email: emailRef, password: passwordRef } as const;

  function handleForgotPassword() {
    if (email.trim() === '') {
      emailRef.current?.focus();
      toast.show('Digite seu e-mail para receber o link de recuperação.');
      return;
    }
    toast.show('Se o e-mail estiver cadastrado, enviaremos um link para criar uma nova senha.');
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const validation = validateLogin({ email, password });
    if (!validation.ok) {
      setInvalidFields(validation.invalidFields);
      const [firstInvalid] = validation.invalidFields;
      if (firstInvalid !== undefined) fieldRefs[firstInvalid].current?.focus();
      return;
    }
    setInvalidFields([]);
    setIsSubmitting(true);
    services.session.signIn(validation.email);
    services.goToPanel();
  }

  const hasError = invalidFields.length > 0;

  return (
    <div className="pagina-login">
      <main className="login">
        <div className="login-varal" aria-hidden="true">
          <svg className="login-corda" viewBox="0 0 600 80" preserveAspectRatio="none">
            <path d="M-10 10 Q 300 110 610 10" fill="none" stroke="#B89D76" strokeWidth="2" />
          </svg>
          <span
            className="login-tag"
            style={{ '--x': '16%', '--y': '18px', '--r': '-6deg' }}
            data-ilu="estrela"
          >
            <Illustration name="estrela" />
          </span>
          <span className="login-tag" style={{ '--x': '50%', '--y': '44px', '--r': '3deg' }} data-ilu="peixe">
            <Illustration name="peixe" />
          </span>
          <span className="login-tag" style={{ '--x': '84%', '--y': '18px', '--r': '-3deg' }} data-ilu="flor">
            <Illustration name="flor" />
          </span>
        </div>

        <form className="login-cartao" noValidate onSubmit={handleSubmit}>
          <span className="fita" aria-hidden="true"></span>
          <Logo href={services.storeUrl} aria-label="Voltar para a loja" />
          <p className="mao login-ola">bem-vinda de volta ♡</p>
          <h1>Painel do ateliê</h1>

          <div className="login-erro" role="alert" hidden={!hasError}>
            {hasError ? LOGIN_ERROR_MESSAGE : ''}
          </div>

          <label className={classNames('campo', invalidFields.includes('email') && 'invalido')}>
            <span>E-mail</span>
            <input
              ref={emailRef}
              type="email"
              name="email"
              autoComplete="username"
              required
              placeholder="voce@panoepapel.com.br"
              value={email}
              aria-invalid={invalidFields.includes('email')}
              onChange={(event) => {
                setEmail(event.target.value);
              }}
            />
          </label>
          <label className={classNames('campo', invalidFields.includes('password') && 'invalido')}>
            <span>Senha</span>
            <span className="campo-senha">
              <input
                ref={passwordRef}
                type={isPasswordVisible ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                aria-invalid={invalidFields.includes('password')}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />
              <button
                type="button"
                className="ver-senha"
                aria-label={isPasswordVisible ? 'Esconder senha' : 'Mostrar senha'}
                onClick={() => {
                  setIsPasswordVisible((isVisible) => !isVisible);
                }}
              >
                {isPasswordVisible ? 'esconder' : 'mostrar'}
              </button>
            </span>
          </label>

          <div className="login-linha">
            <label className="check">
              <input type="checkbox" name="remember" defaultChecked /> <span>Manter conectada</span>
            </label>
            <button type="button" className="link" onClick={handleForgotPassword}>
              Esqueci a senha
            </button>
          </div>

          <button
            className={classNames('btn btn-primario btn-bloco', isSubmitting && 'carregando')}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </button>

          <p className="login-nota">Protótipo: qualquer e-mail e senha entram.</p>
        </form>

        <p className="login-rodape">
          <a href={services.storeUrl}>← voltar para a loja</a>
        </p>
      </main>

      <Toast message={toast.message} isVisible={toast.isVisible} />
    </div>
  );
}
