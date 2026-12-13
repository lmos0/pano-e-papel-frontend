import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import type { AdminAuthMode } from '../../../domain/adminAuth';
import { ApiError } from '../../../shared/errors';
import { err, ok } from '../../../shared/result';
import { createAdminServices, fakeImageReader, InMemoryAdminRepository } from '../../../test/fakes';
import { AdminPanel } from '../AdminPanel';
import type { AdminAccountGateway } from '../ports';

function createAccount(
  mode: AdminAuthMode,
  changePassword: AdminAccountGateway['changePassword'] = () => Promise.resolve(ok(undefined)),
) {
  return {
    fetchAuthMode: vi.fn<AdminAccountGateway['fetchAuthMode']>(() => Promise.resolve(mode)),
    changePassword: vi.fn(changePassword),
  };
}

function renderPanel(account?: AdminAccountGateway) {
  const services = {
    ...createAdminServices(new InMemoryAdminRepository(), fakeImageReader),
    ...(account === undefined ? {} : { account }),
  };
  render(<AdminPanel services={services} />);
  return userEvent.setup();
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Alterar senha' }));
  return screen.getByRole('dialog', { name: 'Alterar senha' });
}

async function fillIn(
  user: ReturnType<typeof userEvent.setup>,
  dialog: HTMLElement,
  values: { readonly current: string; readonly next: string; readonly confirmation: string },
) {
  await user.type(within(dialog).getByLabelText('Senha atual'), values.current);
  await user.type(within(dialog).getByLabelText('Nova senha'), values.next);
  await user.type(within(dialog).getByLabelText('Repita a nova senha'), values.confirmation);
}

const VALID_CHANGE = { current: 'senha-antiga', next: 'senha-nova-123', confirmation: 'senha-nova-123' };

describe('admin password change', () => {
  it('is not offered when the backend logs in through Cloudflare Access', async () => {
    const account = createAccount('cloudflare_access');
    renderPanel(account);

    await waitFor(() => {
      expect(account.fetchAuthMode).toHaveBeenCalled();
    });
    expect(screen.queryByRole('button', { name: 'Alterar senha' })).not.toBeInTheDocument();
  });

  it('is not offered in demo mode, without an API', () => {
    renderPanel();

    expect(screen.queryByRole('button', { name: 'Alterar senha' })).not.toBeInTheDocument();
  });

  it('changes the password, closes the dialog and tells the person what happened', async () => {
    const account = createAccount('password');
    const user = renderPanel(account);

    const dialog = await openDialog(user);
    await fillIn(user, dialog, VALID_CHANGE);
    await user.click(within(dialog).getByRole('button', { name: 'Salvar nova senha' }));

    expect(account.changePassword).toHaveBeenCalledWith({
      currentPassword: 'senha-antiga',
      newPassword: 'senha-nova-123',
    });
    expect(
      await screen.findByText('Senha alterada. Outros aparelhos vão pedir a senha nova.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Alterar senha' })).not.toBeInTheDocument();
  });

  it('points to the current password and clears it when the backend says it is wrong', async () => {
    const account = createAccount('password', () =>
      Promise.resolve(err({ reason: 'wrongCurrentPassword', message: 'A senha atual está incorreta.' })),
    );
    const user = renderPanel(account);

    const dialog = await openDialog(user);
    await fillIn(user, dialog, VALID_CHANGE);
    await user.click(within(dialog).getByRole('button', { name: 'Salvar nova senha' }));

    const currentField = within(dialog).getByLabelText('Senha atual');
    await waitFor(() => {
      expect(currentField).toHaveAccessibleDescription('A senha atual está incorreta.');
    });
    expect(currentField).toHaveAttribute('aria-invalid', 'true');
    expect(currentField).toHaveValue('');
    expect(currentField).toHaveFocus();
    expect(within(dialog).getByLabelText('Nova senha')).toHaveValue('senha-nova-123');
    expect(within(dialog).getByRole('button', { name: 'Salvar nova senha' })).toBeEnabled();
  });

  it('does not call the backend when the two new passwords differ', async () => {
    const account = createAccount('password');
    const user = renderPanel(account);

    const dialog = await openDialog(user);
    await fillIn(user, dialog, { ...VALID_CHANGE, confirmation: 'senha-nova-124' });
    await user.click(within(dialog).getByRole('button', { name: 'Salvar nova senha' }));

    expect(within(dialog).getByLabelText('Repita a nova senha')).toHaveAccessibleDescription(
      'As duas senhas novas não estão iguais.',
    );
    expect(account.changePassword).not.toHaveBeenCalled();
  });

  it('asks for at least 8 characters before calling the backend', async () => {
    const account = createAccount('password');
    const user = renderPanel(account);

    const dialog = await openDialog(user);
    expect(within(dialog).getByLabelText('Nova senha')).toHaveAccessibleDescription('De 8 a 128 caracteres.');
    await fillIn(user, dialog, { current: 'senha-antiga', next: 'curta', confirmation: 'curta' });
    await user.click(within(dialog).getByRole('button', { name: 'Salvar nova senha' }));

    expect(within(dialog).getByLabelText('Nova senha')).toHaveAccessibleDescription(
      'A nova senha precisa ter pelo menos 8 caracteres.',
    );
    expect(account.changePassword).not.toHaveBeenCalled();
  });

  it('shows the server message when there were too many attempts, and lets the person try later', async () => {
    const account = createAccount('password', () =>
      Promise.reject(new ApiError(429, 'RATE_LIMIT_EXCEEDED', 'Muitas tentativas em pouco tempo.')),
    );
    const user = renderPanel(account);

    const dialog = await openDialog(user);
    await fillIn(user, dialog, VALID_CHANGE);
    await user.click(within(dialog).getByRole('button', { name: 'Salvar nova senha' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Muitas tentativas em pouco tempo.');
    expect(within(dialog).getByRole('button', { name: 'Salvar nova senha' })).toBeEnabled();
  });

  it('sends a single change while the first one is pending', async () => {
    const account = createAccount('password', () => new Promise(() => undefined));
    const user = renderPanel(account);

    const dialog = await openDialog(user);
    await fillIn(user, dialog, VALID_CHANGE);
    await user.click(within(dialog).getByRole('button', { name: 'Salvar nova senha' }));
    await user.type(within(dialog).getByLabelText('Repita a nova senha'), '{Enter}');

    expect(account.changePassword).toHaveBeenCalledTimes(1);
    expect(within(dialog).getByRole('button', { name: 'Salvando…' })).toBeDisabled();
  });
});
