import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { err, ok } from '../../shared/result';
import {
  createCustomerServices,
  createFakeCustomerAccountGateway,
  deferred,
  ORDER_PUBLIC_ID,
  sampleCustomerOrder,
} from '../../test/customerFakes';
import { MyOrdersPage } from './MyOrdersPage';
import type { CustomerAccountGateway } from './ports';

const signedOutGateway = (overrides: Partial<CustomerAccountGateway> = {}) =>
  createFakeCustomerAccountGateway({ listOrders: () => Promise.resolve(err('signed_out')), ...overrides });

function renderMyOrders(account: CustomerAccountGateway, accessToken: string | null = null) {
  const user = userEvent.setup();
  const onAccessTokenRead = vi.fn();
  render(
    // Strict Mode runs effects twice, as in development: the single-use token must still be spent once.
    <StrictMode>
      <MyOrdersPage
        services={createCustomerServices({ account })}
        accessToken={accessToken}
        onAccessTokenRead={onAccessTokenRead}
      />
    </StrictMode>,
  );
  return { user, onAccessTokenRead };
}

describe('my orders — without a session', () => {
  it('asks for the e-mail and gives the same answer whether or not it has orders', async () => {
    const requestAccessLink = vi.fn<CustomerAccountGateway['requestAccessLink']>(() => Promise.resolve());
    const { user } = renderMyOrders(signedOutGateway({ requestAccessLink }));

    await user.type(await screen.findByLabelText('Seu e-mail'), '  alice@exemplo.com.br ');
    await user.click(screen.getByRole('button', { name: 'Receber link de acesso' }));

    expect(await screen.findByText(/Se houver pedidos com este e-mail/)).toBeInTheDocument();
    expect(requestAccessLink).toHaveBeenCalledWith('alice@exemplo.com.br');
  });

  it('points out an invalid e-mail and sends nothing', async () => {
    const requestAccessLink = vi.fn<CustomerAccountGateway['requestAccessLink']>();
    const { user } = renderMyOrders(signedOutGateway({ requestAccessLink }));

    await user.type(await screen.findByLabelText('Seu e-mail'), 'alice@');
    await user.click(screen.getByRole('button', { name: 'Receber link de acesso' }));

    expect(screen.getByLabelText('Seu e-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Informe um e-mail válido/)).toBeInTheDocument();
    expect(requestAccessLink).not.toHaveBeenCalled();
  });

  it('asks for one link only, however many times the button is pressed', async () => {
    const pending = deferred<undefined>();
    const requestAccessLink = vi.fn<CustomerAccountGateway['requestAccessLink']>(() => pending.promise);
    const { user } = renderMyOrders(signedOutGateway({ requestAccessLink }));

    await user.type(await screen.findByLabelText('Seu e-mail'), 'alice@exemplo.com.br');
    const form = screen.getByRole('button', { name: 'Receber link de acesso' }).closest('form');
    if (form === null) throw new Error('The e-mail form is missing.');
    act(() => {
      form.requestSubmit();
      form.requestSubmit();
    });

    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
    expect(requestAccessLink).toHaveBeenCalledTimes(1);
    await act(async () => {
      pending.resolve(undefined);
      await pending.promise;
    });
  });
});

describe('my orders — arriving from the access link', () => {
  it('opens the session with the token once, removes it from the address and lists the orders', async () => {
    const openSession = vi.fn<CustomerAccountGateway['openSession']>(() => Promise.resolve(ok(undefined)));
    const orders = [sampleCustomerOrder({ status: 'shipped', number: 1042 })];
    const { onAccessTokenRead } = renderMyOrders(
      createFakeCustomerAccountGateway({ openSession, listOrders: () => Promise.resolve(ok(orders)) }),
      'token-do-email',
    );

    const link = await screen.findByRole('link', { name: /Pedido #1042/ });
    expect(link).toHaveAttribute('href', `/pedido/${ORDER_PUBLIC_ID}`);
    expect(within(link).getByText('Enviado')).toBeInTheDocument();
    expect(within(link).getByText('R$ 212,50')).toBeInTheDocument();
    expect(openSession).toHaveBeenCalledTimes(1);
    expect(openSession).toHaveBeenCalledWith('token-do-email');
    expect(onAccessTokenRead).toHaveBeenCalledTimes(1);
  });

  it('explains an expired or used link and offers to send a new one', async () => {
    renderMyOrders(
      createFakeCustomerAccountGateway({ openSession: () => Promise.resolve(err('link_invalid')) }),
      'token-usado',
    );

    expect(await screen.findByText(/Este link de acesso expirou ou já foi usado/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Receber link de acesso' })).toBeInTheDocument();
  });
});

describe('my orders — with a session', () => {
  it('says so when the e-mail has no orders yet', async () => {
    renderMyOrders(createFakeCustomerAccountGateway({ listOrders: () => Promise.resolve(ok([])) }));

    expect(await screen.findByText('Ainda não há pedidos feitos com este e-mail.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });

  it('offers to try again when the server fails, and recovers', async () => {
    const listOrders = vi
      .fn<CustomerAccountGateway['listOrders']>()
      .mockRejectedValueOnce(new Error('Service unavailable'))
      .mockResolvedValueOnce(ok([sampleCustomerOrder()]));
    const { user } = renderMyOrders(createFakeCustomerAccountGateway({ listOrders }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar seus pedidos agora.',
    );
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('link', { name: /Pedido #1042/ })).toBeInTheDocument();
  });

  it('signs out and goes back to the e-mail form', async () => {
    const signOut = vi.fn<CustomerAccountGateway['signOut']>(() => Promise.resolve());
    const { user } = renderMyOrders(
      createFakeCustomerAccountGateway({
        listOrders: () => Promise.resolve(ok([sampleCustomerOrder()])),
        signOut,
      }),
    );

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(await screen.findByText(/Você saiu/)).toBeInTheDocument();
    expect(screen.getByLabelText('Seu e-mail')).toBeInTheDocument();
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it('says the page is unavailable in the demo store, without an API', () => {
    render(
      <MyOrdersPage services={createCustomerServices({})} accessToken={null} onAccessTokenRead={vi.fn()} />,
    );

    expect(screen.getByText(/não está disponível nesta versão de demonstração/)).toBeInTheDocument();
  });
});
