import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ApiError, AppError } from '../../shared/errors';
import { LoginPage } from './LoginPage';
import type { AdminAuthMode } from '../../domain/adminAuth';
import type { AdminCredentials, AdminLoginGateway, AdminLoginServices } from './ports';

interface LoginGatewayFake {
  readonly fetchMode?: () => Promise<AdminAuthMode>;
  readonly signIn?: (credentials: AdminCredentials) => Promise<void>;
}

function createLoginGateway(fake: LoginGatewayFake = {}) {
  return {
    fetchMode: vi.fn<AdminLoginGateway['fetchMode']>(fake.fetchMode ?? (() => Promise.resolve('password'))),
    signIn: vi.fn<AdminLoginGateway['signIn']>(fake.signIn ?? (() => Promise.resolve())),
  };
}

function renderLogin(options: { login?: AdminLoginGateway; hasSessionEnded?: boolean } = {}) {
  const services = {
    session: { signIn: vi.fn() },
    goToPanel: vi.fn(),
    storeUrl: '../index.html',
    ...(options.login === undefined ? {} : { login: options.login }),
  } satisfies AdminLoginServices;
  render(<LoginPage services={services} hasSessionEnded={options.hasSessionEnded ?? false} />);
  return { services, user: userEvent.setup() };
}

async function typeCredentials(user: ReturnType<typeof userEvent.setup>, email: string, password: string) {
  await user.type(await screen.findByLabelText('E-mail'), email);
  if (password !== '') await user.type(screen.getByLabelText('Senha'), password);
}

describe('admin login by e-mailed code (Cloudflare Access, and demo mode without an API)', () => {
  it('points out an invalid e-mail and does not ask for a code', async () => {
    const { services, user } = renderLogin();

    await user.type(screen.getByLabelText('E-mail'), 'atelie');
    await user.click(screen.getByRole('button', { name: 'Enviar código' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Confira o e-mail para continuar.');
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByLabelText('Código de acesso')).not.toBeInTheDocument();
    expect(services.session.signIn).not.toHaveBeenCalled();
  });

  it('refuses a code that is not six digits', async () => {
    const { services, user } = renderLogin();

    await user.type(screen.getByLabelText('E-mail'), 'atelie@exemplo.com.br');
    await user.click(screen.getByRole('button', { name: 'Enviar código' }));
    await user.type(screen.getByLabelText('Código de acesso'), '123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Digite os 6 números do código');
    expect(services.session.signIn).not.toHaveBeenCalled();
  });

  it('signs in once with the code and goes to the panel', async () => {
    const { services, user } = renderLogin();

    await user.type(screen.getByLabelText('E-mail'), ' Atelie@Exemplo.com.br ');
    await user.click(screen.getByRole('button', { name: 'Enviar código' }));
    expect(screen.getByText('atelie@exemplo.com.br')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Código de acesso'), '123 456');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(services.session.signIn).toHaveBeenCalledWith('atelie@exemplo.com.br');
    expect(services.goToPanel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled();
  });

  it('keeps the code screen when the backend uses Cloudflare Access', async () => {
    renderLogin({ login: createLoginGateway({ fetchMode: () => Promise.resolve('cloudflare_access') }) });

    expect(await screen.findByRole('button', { name: 'Enviar código' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Senha')).not.toBeInTheDocument();
  });
});

describe('admin login by password', () => {
  it('signs in with the e-mail normalized and the password as typed, then goes to the panel', async () => {
    const login = createLoginGateway();
    const { services, user } = renderLogin({ login });

    await typeCredentials(user, ' Atelie@Exemplo.com.br ', ' senha com espaços ');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(login.signIn).toHaveBeenCalledWith({
      email: 'atelie@exemplo.com.br',
      password: ' senha com espaços ',
    });
    expect(services.goToPanel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled();
  });

  it('shows the server message and clears the password when the credentials are wrong', async () => {
    const login = createLoginGateway({
      signIn: () =>
        Promise.reject(
          new ApiError(
            401,
            'INVALID_ADMIN_CREDENTIALS',
            'E-mail ou senha incorretos. Confira e tente novamente.',
          ),
        ),
    });
    const { services, user } = renderLogin({ login });

    await typeCredentials(user, 'atelie@exemplo.com.br', 'senha-errada');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.');
    expect(screen.getByLabelText('Senha')).toHaveValue('');
    expect(screen.getByLabelText('Senha')).toHaveFocus();
    expect(screen.getByLabelText('E-mail')).toHaveValue('atelie@exemplo.com.br');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
    expect(services.goToPanel).not.toHaveBeenCalled();
  });

  it('tells the person to wait when there were too many attempts', async () => {
    const login = createLoginGateway({
      signIn: () =>
        Promise.reject(
          new ApiError(429, 'RATE_LIMIT_EXCEEDED', 'Muitas tentativas de login em pouco tempo.'),
        ),
    });
    const { user } = renderLogin({ login });

    await typeCredentials(user, 'atelie@exemplo.com.br', 'qualquer-senha');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Muitas tentativas de login em pouco tempo.');
  });

  it('asks for the password without calling the server when it is empty', async () => {
    const login = createLoginGateway();
    const { user } = renderLogin({ login });

    await typeCredentials(user, 'atelie@exemplo.com.br', '');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Digite a sua senha para continuar.');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Digite a sua senha para continuar.');
    expect(login.signIn).not.toHaveBeenCalled();
  });

  it('points out an invalid e-mail without calling the server', async () => {
    const login = createLoginGateway();
    const { user } = renderLogin({ login });

    await typeCredentials(user, 'atelie', 'uma-senha-qualquer');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Confira o e-mail para continuar.');
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(login.signIn).not.toHaveBeenCalled();
  });

  it('sends a single sign-in while the first one is pending', async () => {
    const login = createLoginGateway({ signIn: () => new Promise<void>(() => undefined) });
    const { user } = renderLogin({ login });

    await typeCredentials(user, 'atelie@exemplo.com.br', 'uma-senha-qualquer');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.type(screen.getByLabelText('Senha'), '{Enter}');

    expect(login.signIn).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled();
  });

  it('shows and hides the password on request', async () => {
    const { user } = renderLogin({ login: createLoginGateway() });

    await typeCredentials(user, 'atelie@exemplo.com.br', 'segredo');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Esconder senha' }));
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
  });

  it('offers to try again when the login mode cannot be loaded', async () => {
    const fetchMode = vi
      .fn<() => Promise<AdminAuthMode>>()
      .mockRejectedValueOnce(new AppError('network_failed', 'Não foi possível conectar ao servidor da loja.'))
      .mockResolvedValueOnce('password');
    const { user } = renderLogin({ login: createLoginGateway({ fetchMode }) });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível conectar ao servidor da loja.',
    );
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByLabelText('Senha')).toBeInTheDocument();
  });

  it('explains why the person is back at the login when the session ended', async () => {
    renderLogin({ login: createLoginGateway(), hasSessionEnded: true });

    expect(screen.getByText('Sua sessão terminou. Entre de novo para continuar.')).toBeInTheDocument();
    expect(await screen.findByLabelText('Senha')).toBeInTheDocument();
  });
});
