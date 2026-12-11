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
  it('points out the invalid fields and does not sign in', async () => {
    const { services, user } = renderLogin();

    await user.type(screen.getByLabelText('E-mail'), 'atelie');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Confira o e-mail e a senha para continuar.');
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
    expect(services.session.signIn).not.toHaveBeenCalled();
  });

  it('signs in once and goes to the panel', async () => {
    const { services, user } = renderLogin();

    await user.type(screen.getByLabelText('E-mail'), 'atelie@exemplo.com.br');
    await user.type(screen.getByLabelText('Senha'), 'qualquer');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(services.session.signIn).toHaveBeenCalledWith('atelie@exemplo.com.br');
    expect(services.goToPanel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled();
  });
});
