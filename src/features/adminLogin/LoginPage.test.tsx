import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { LoginPage } from './LoginPage';

function renderLogin() {
  const services = { session: { signIn: vi.fn() }, goToPanel: vi.fn(), storeUrl: '../index.html' };
  render(<LoginPage services={services} />);
  return { services, user: userEvent.setup() };
}

describe('admin login', () => {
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
});
