import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CustomerOrder } from '../../domain/customerOrders';
import { ApiError } from '../../shared/errors';
import { err, ok } from '../../shared/result';
import {
  createCustomerServices,
  createFakeOrderTrackingGateway,
  deferred,
  InMemoryClipboard,
  ORDER_KEY,
  ORDER_PUBLIC_ID,
  sampleCustomerOrder,
} from '../../test/customerFakes';
import { OrderPage } from './OrderPage';
import type { OrderRequestSubmission, OrderTrackingGateway } from './ports';

function gatewayShowing(order: CustomerOrder, overrides: Partial<OrderTrackingGateway> = {}) {
  return createFakeOrderTrackingGateway({ fetchOrder: () => Promise.resolve(ok(order)), ...overrides });
}

interface OrderAddress {
  readonly publicId?: string;
  readonly orderKey?: string | null;
}

function renderOrderPage(gateway: OrderTrackingGateway, address: OrderAddress = {}) {
  const { publicId = ORDER_PUBLIC_ID, orderKey = ORDER_KEY } = address;
  const user = userEvent.setup();
  const clipboard = new InMemoryClipboard();
  render(
    <OrderPage
      services={createCustomerServices({ orders: gateway }, clipboard)}
      publicId={publicId}
      orderKey={orderKey}
    />,
  );
  return { user, clipboard };
}

describe('order page', () => {
  it('shows the number, total, ship date and the current step of a paid order', async () => {
    renderOrderPage(gatewayShowing(sampleCustomerOrder({ status: 'inProduction' })));

    expect(await screen.findByRole('heading', { level: 1, name: 'Pedido #1042' })).toBeInTheDocument();
    const timeline = screen.getByRole('list', { name: 'Andamento do pedido' });
    expect(
      within(timeline)
        .getAllByRole('listitem')
        .map((step) => step.textContent),
    ).toEqual(['Pago', 'Em produção', 'Enviado', 'Entregue']);
    expect(within(timeline).getByText('Em produção')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(/Previsão de envio/)).toHaveTextContent(
      'Previsão de envio: 18 de dez de 2026 · PAC',
    );
    expect(screen.getByText('R$ 212,50')).toBeInTheDocument();
    expect(screen.getByText('Nome: Alice')).toBeInTheDocument();
  });

  it('asks the API with the key from the link', async () => {
    const fetchOrder = vi.fn<OrderTrackingGateway['fetchOrder']>(() =>
      Promise.resolve(ok(sampleCustomerOrder())),
    );
    renderOrderPage(createFakeOrderTrackingGateway({ fetchOrder }));

    await screen.findByRole('heading', { name: 'Pedido #1042' });
    expect(fetchOrder).toHaveBeenCalledWith(ORDER_PUBLIC_ID, ORDER_KEY, expect.any(AbortSignal));
  });

  it('shows the tracking code and the shipping service once the order ships, ready to copy', async () => {
    const order = sampleCustomerOrder({ status: 'shipped', trackingCode: 'BR123456789BR' });
    const { user, clipboard } = renderOrderPage(gatewayShowing(order));

    expect(await screen.findByText('BR123456789BR')).toBeInTheDocument();
    expect(screen.getByText('Envio por PAC')).toBeInTheDocument();
    expect(screen.queryByText(/Previsão de envio/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copiar código' }));

    expect(clipboard.copiedTexts).toEqual(['BR123456789BR']);
    expect(await screen.findByRole('status')).toHaveTextContent('Código de rastreio copiado.');
  });

  it.each([
    ['pendingPayment', 'Ainda não recebemos o pagamento.'],
    ['expired', 'o pedido expirou'],
    ['cancelled', 'Este pedido foi cancelado.'],
    ['returned', 'A devolução deste pedido foi concluída.'],
  ] as const)('shows a %s order as a note instead of the timeline', async (status, notice) => {
    renderOrderPage(gatewayShowing(sampleCustomerOrder({ status, shipBy: null })));

    expect(await screen.findByText(new RegExp(notice))).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Andamento do pedido' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Pedir/ })).not.toBeInTheDocument();
  });

  it('explains a wrong or missing key kindly and points to "meus pedidos"', async () => {
    renderOrderPage(
      createFakeOrderTrackingGateway({ fetchOrder: () => Promise.resolve(err('unavailable')) }),
      {
        orderKey: null,
      },
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos abrir este pedido.');
    expect(screen.getByRole('link', { name: 'Ver meus pedidos' })).toHaveAttribute('href', '/meus-pedidos');
  });

  it('does not ask the API about an address that is not an order id', () => {
    const fetchOrder = vi.fn<OrderTrackingGateway['fetchOrder']>();
    renderOrderPage(createFakeOrderTrackingGateway({ fetchOrder }), { publicId: 'nao-e-um-pedido' });

    expect(screen.getByRole('alert')).toHaveTextContent('Não conseguimos abrir este pedido.');
    expect(fetchOrder).not.toHaveBeenCalled();
  });

  it('offers to try again when the server fails, and recovers', async () => {
    const fetchOrder = vi
      .fn<OrderTrackingGateway['fetchOrder']>()
      .mockRejectedValueOnce(new Error('Service unavailable'))
      .mockResolvedValueOnce(ok(sampleCustomerOrder()));
    const { user } = renderOrderPage(createFakeOrderTrackingGateway({ fetchOrder }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o pedido agora.');
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { name: 'Pedido #1042' })).toBeInTheDocument();
  });

  it('says the page is unavailable in the demo store, without an API', () => {
    render(
      <OrderPage services={createCustomerServices({})} publicId={ORDER_PUBLIC_ID} orderKey={ORDER_KEY} />,
    );

    expect(screen.getByText(/não está disponível nesta versão de demonstração/)).toBeInTheDocument();
  });
});

describe('order page — cancellation and return', () => {
  it('sends a cancellation with its reason and shows it under analysis', async () => {
    const paid = sampleCustomerOrder({ status: 'paid' });
    const underAnalysis = sampleCustomerOrder({
      status: 'paid',
      requests: [
        { kind: 'cancel', status: 'requested', ownerNote: null, createdAt: '2026-12-10T15:00:00.000Z' },
      ],
    });
    const fetchOrder = vi
      .fn<OrderTrackingGateway['fetchOrder']>()
      .mockResolvedValueOnce(ok(paid))
      .mockResolvedValueOnce(ok(underAnalysis));
    const submitRequest = vi.fn<OrderTrackingGateway['submitRequest']>(() => Promise.resolve());
    const { user } = renderOrderPage(createFakeOrderTrackingGateway({ fetchOrder, submitRequest }));

    await user.click(await screen.findByRole('button', { name: 'Pedir cancelamento' }));
    await user.type(screen.getByLabelText('Motivo'), 'Mudei a data da festa');
    await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

    expect(
      await screen.findByText('Solicitação enviada. O ateliê vai analisar e responder por e-mail.'),
    ).toBeInTheDocument();
    expect(submitRequest).toHaveBeenCalledWith(ORDER_PUBLIC_ID, ORDER_KEY, {
      kind: 'cancel',
      reason: 'Mudei a data da festa',
    });
    expect(await screen.findByText('em análise pelo ateliê')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pedir cancelamento' })).not.toBeInTheDocument();
  });

  it('offers a return once the order is delivered', async () => {
    renderOrderPage(gatewayShowing(sampleCustomerOrder({ status: 'delivered', trackingCode: 'BR1BR' })));

    expect(await screen.findByRole('button', { name: 'Pedir devolução' })).toBeInTheDocument();
  });

  it('asks for a longer reason and sends nothing when it is too short', async () => {
    const submitRequest = vi.fn<OrderTrackingGateway['submitRequest']>();
    const { user } = renderOrderPage(gatewayShowing(sampleCustomerOrder(), { submitRequest }));

    await user.click(await screen.findByRole('button', { name: 'Pedir cancelamento' }));
    await user.type(screen.getByLabelText('Motivo'), 'não');
    await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

    expect(screen.getByLabelText('Motivo')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/pelo menos 5 letras/)).toBeInTheDocument();
    expect(submitRequest).not.toHaveBeenCalled();
  });

  it('sends a request only once, however many times the button is pressed', async () => {
    const pending = deferred<undefined>();
    const submitRequest = vi.fn<
      (publicId: string, key: string | null, request: OrderRequestSubmission) => Promise<void>
    >(() => pending.promise);
    const { user } = renderOrderPage(gatewayShowing(sampleCustomerOrder(), { submitRequest }));

    await user.click(await screen.findByRole('button', { name: 'Pedir cancelamento' }));
    await user.type(screen.getByLabelText('Motivo'), 'Mudei a data da festa');
    const form = screen.getByRole('button', { name: 'Enviar solicitação' }).closest('form');
    if (form === null) throw new Error('The request form is missing.');
    // Two submits in a row, before React re-renders the disabled button.
    act(() => {
      form.requestSubmit();
      form.requestSubmit();
    });

    expect(await screen.findByRole('button', { name: 'Enviando…' })).toBeDisabled();
    expect(submitRequest).toHaveBeenCalledTimes(1);
    await act(async () => {
      pending.resolve(undefined);
      await pending.promise;
    });
  });

  it('keeps the form and shows the reason when the studio already has an open request', async () => {
    const conflict = new ApiError(
      409,
      'OPEN_REQUEST_ALREADY_EXISTS',
      'Este pedido já possui uma solicitação em análise.',
    );
    const { user } = renderOrderPage(
      gatewayShowing(sampleCustomerOrder(), { submitRequest: () => Promise.reject(conflict) }),
    );

    await user.click(await screen.findByRole('button', { name: 'Pedir cancelamento' }));
    await user.type(screen.getByLabelText('Motivo'), 'Mudei a data da festa');
    await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este pedido já possui uma solicitação em análise.',
    );
    expect(screen.getByRole('button', { name: 'Enviar solicitação' })).toBeEnabled();
  });

  it('shows the studio answer to a declined request', async () => {
    const order = sampleCustomerOrder({
      status: 'inProduction',
      requests: [
        {
          kind: 'cancel',
          status: 'rejected',
          ownerNote: 'A peça já estava pronta.',
          createdAt: '2026-12-09T10:00:00.000Z',
        },
      ],
    });
    renderOrderPage(gatewayShowing(order));

    expect(await screen.findByText('recusada')).toBeInTheDocument();
    expect(screen.getByText('Resposta do ateliê: A peça já estava pronta.')).toBeInTheDocument();
  });
});
