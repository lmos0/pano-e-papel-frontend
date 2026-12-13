import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { AppError } from '../../shared/errors';
import { createAdminServices, fakeImageReader, InMemoryAdminRepository } from '../../test/fakes';
import { AdminPanel } from './AdminPanel';

function renderPanel(hash: string) {
  window.history.replaceState(null, '', hash === '' ? window.location.pathname : hash);
  const repository = new InMemoryAdminRepository();
  render(<AdminPanel services={createAdminServices(repository, fakeImageReader)} />);
  return { repository, user: userEvent.setup() };
}

function savedProduct(repository: InMemoryAdminRepository, productId: string) {
  return repository.savedData.products.find((product) => product.id === productId);
}

function savedOrder(repository: InMemoryAdminRepository, orderId: string) {
  return repository.savedData.orders.find((order) => order.id === orderId);
}

describe('admin panel', () => {
  it('greets the studio and highlights what needs attention', () => {
    renderPanel('');

    expect(screen.getByRole('heading', { level: 1, name: 'Visão geral' })).toBeInTheDocument();
    expect(screen.getByText('boa tarde, ateliê ✿')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Pedidos novos\s*2/ })).toBeInTheDocument();
  });

  it('saves a price typed straight into the products table', async () => {
    const { repository, user } = renderPanel('#produtos');
    const priceField = screen.getByLabelText('Preço de Topper com nome em arame');

    await user.clear(priceField);
    await user.type(priceField, '95{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent(/agora é R\$\s95,00/);
    expect(savedProduct(repository, 'topper-nome')?.priceCents).toBe(9500);
  });

  it('refuses a zero price and keeps the saved one', async () => {
    const { repository, user } = renderPanel('#produtos');
    const priceField = screen.getByLabelText('Preço de Topper com nome em arame');

    await user.clear(priceField);
    await user.type(priceField, '0{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('O preço precisa ser maior que zero.');
    expect(priceField).toHaveValue(89);
    expect(savedProduct(repository, 'topper-nome')?.priceCents).toBe(8900);
  });

  it('removes a product only after confirmation', async () => {
    const { repository, user } = renderPanel('#produtos');

    await user.click(screen.getByRole('button', { name: 'Remover Flores de papel (trio)' }));
    const dialog = screen.getByRole('dialog', { name: 'Remover “Flores de papel (trio)”?' });
    expect(savedProduct(repository, 'flor')).toBeDefined();

    await user.click(within(dialog).getByRole('button', { name: 'Remover produto' }));

    expect(savedProduct(repository, 'flor')).toBeUndefined();
    expect(screen.queryByRole('button', { name: 'Remover Flores de papel (trio)' })).not.toBeInTheDocument();
  });

  it('creates a product from the editor and rejects it while the name is missing', async () => {
    const { repository, user } = renderPanel('#produtos');
    await user.click(screen.getByRole('button', { name: 'Novo produto' }));
    const editor = screen.getByRole('dialog', { name: 'Uma peça nova ✂' });

    await user.click(within(editor).getByRole('button', { name: 'Criar produto' }));
    expect(within(editor).getByLabelText('Nome do produto')).toHaveAttribute('aria-invalid', 'true');

    await user.type(within(editor).getByLabelText('Nome do produto'), 'Topper de Nuvem');
    await user.type(within(editor).getByLabelText('Preço'), '72.5');
    await user.click(within(editor).getByRole('button', { name: 'Criar produto' }));

    expect(repository.savedData.products[0]).toMatchObject({
      id: 'topper-de-nuvem-abc123',
      name: 'Topper de Nuvem',
      priceCents: 7250,
    });
  });

  it('starts production of a paid order and tells who will be notified', async () => {
    const { repository, user } = renderPanel('#pedidos');

    await user.click(screen.getByRole('button', { name: 'Abrir pedido #1048' }));
    const drawer = screen.getByRole('dialog', { name: '#1048' });
    await user.click(within(drawer).getByRole('button', { name: 'Iniciar produção' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Pedido #1048 em produção. Ana recebe um e-mail avisando.',
    );
    expect(savedOrder(repository, '#1048')?.status).toBe('inProduction');
    expect(within(drawer).getByText('Produção iniciada')).toBeInTheDocument();
  });

  it('ships an order only after the tracking code is typed', async () => {
    const { repository, user } = renderPanel('#pedidos');

    await user.click(screen.getByRole('button', { name: 'Abrir pedido #1046' }));
    const drawer = screen.getByRole('dialog', { name: '#1046' });
    await user.click(within(drawer).getByRole('button', { name: 'Criar envio no Melhor Envio' }));
    expect(savedOrder(repository, '#1046')?.shipmentId).toBe('ME-ABC123');

    await user.click(within(drawer).getByRole('button', { name: 'Marcar como enviado' }));
    expect(savedOrder(repository, '#1046')?.status).toBe('inProduction');

    await user.type(within(drawer).getByLabelText('Código de rastreio'), 'QB111222333BR');
    await user.click(within(drawer).getByRole('button', { name: 'Marcar como enviado' }));
    expect(savedOrder(repository, '#1046')).toMatchObject({
      status: 'shipped',
      trackingCode: 'QB111222333BR',
    });
  });

  it('approves a cancellation, returns the stock and records the refund once it is done', async () => {
    const { repository, user } = renderPanel('#pedidos');

    await user.click(screen.getByRole('button', { name: 'Abrir pedido #1047' }));
    const drawer = screen.getByRole('dialog', { name: '#1047' });
    expect(within(drawer).getByRole('button', { name: 'Iniciar produção' })).toBeDisabled();
    await user.type(within(drawer).getByLabelText(/Observação para o cliente/), 'Sem problemas!');
    await user.click(within(drawer).getByRole('button', { name: 'Aprovar cancelamento' }));

    expect(savedOrder(repository, '#1047')).toMatchObject({ status: 'cancelled', refundStatus: 'pending' });
    expect(savedOrder(repository, '#1047')?.requests[0]?.ownerNote).toBe('Sem problemas!');
    expect(savedProduct(repository, 'peixinho')?.stockUnits).toBe(16);

    await user.click(within(drawer).getByRole('button', { name: 'Marcar estorno como concluído' }));
    expect(savedOrder(repository, '#1047')?.refundStatus).toBe('done');
  });

  it('does not show more Instagram posts than the site has room for', async () => {
    const { repository, user } = renderPanel('#instagram');
    const before = repository.savedData.instagramPosts;

    await user.click(screen.getByRole('button', { name: /^Metal repuxado: a joaninha/ }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'O site mostra até 6 posts. Tire um para incluir outro.',
    );
    expect(repository.savedData.instagramPosts).toBe(before);
  });

  it('marks a message as read when it is opened and archives it', async () => {
    const { repository, user } = renderPanel('#mensagens');

    await user.click(screen.getByRole('button', { name: /Paula Teixeira/ }));
    expect(repository.savedData.messages.find((message) => message.id === 'm7')?.isRead).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Arquivar' }));

    expect(repository.savedData.messages.find((message) => message.id === 'm7')?.status).toBe('archived');
    expect(screen.getByText('escolha uma mensagem para ler')).toBeInTheDocument();
  });

  it('opens WhatsApp to answer a quote request sent with a phone number', async () => {
    const { user } = renderPanel('#mensagens');

    await user.click(screen.getByRole('button', { name: /Roberto Antunes/ }));

    expect(screen.getByRole('link', { name: 'Abrir no WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/5531987654321',
    );
  });

  it('adds an Instagram post from its link, photo and caption', async () => {
    const { repository, user } = renderPanel('#instagram');

    await user.click(screen.getByRole('button', { name: 'Adicionar post' }));
    const dialog = screen.getByRole('dialog', { name: 'Adicionar post' });
    await user.type(
      within(dialog).getByLabelText('Link do post'),
      'https://www.instagram.com/reel/Novo123/?igsh=x',
    );
    await user.upload(
      within(dialog).getByLabelText(/Escolher foto/),
      new File(['foto'], 'foto.jpg', { type: 'image/jpeg' }),
    );
    await user.type(within(dialog).getByLabelText(/Legenda/), 'Topper da Malu');
    await user.click(within(dialog).getByRole('button', { name: 'Adicionar post' }));

    expect(repository.savedData.instagramPosts[0]).toMatchObject({
      url: 'https://www.instagram.com/p/Novo123/',
      caption: 'Topper da Malu',
      position: null,
    });
  });

  it('refuses to remove a category that still has products, and removes an empty one', async () => {
    const { repository, user } = renderPanel('#categorias');

    await user.click(screen.getByRole('button', { name: 'Remover Toppers' }));
    expect(screen.getByRole('status')).toHaveTextContent('Mova os 2 produtos de “Toppers”');

    await user.type(screen.getByLabelText('Nome da nova categoria'), 'Lembrancinhas');
    await user.click(screen.getByRole('button', { name: 'Adicionar categoria' }));
    await user.click(screen.getByRole('button', { name: 'Remover Lembrancinhas' }));
    await user.click(
      within(screen.getByRole('dialog', { name: 'Remover “Lembrancinhas”?' })).getByRole('button', {
        name: 'Remover categoria',
      }),
    );

    expect(repository.savedData.categories.map((category) => category.name)).toEqual([
      'Toppers',
      'Mesa posta',
      'Tecido',
      'Decoração',
    ]);
  });

  it('keeps each price adjustment in the history with its reason', async () => {
    const { repository, user } = renderPanel('#produtos');

    await user.click(screen.getByRole('button', { name: 'Reajustar preços' }));
    const dialog = screen.getByRole('dialog', { name: 'Reajustar vários preços' });
    await user.type(within(dialog).getByLabelText(/Motivo/), 'Papel subiu');
    await user.click(within(dialog).getByRole('button', { name: 'Aplicar reajuste' }));

    expect(repository.savedData.priceAdjustments[0]).toMatchObject({ percent: 10, note: 'Papel subiu' });
    await user.click(screen.getByRole('button', { name: 'Histórico de preços' }));
    expect(screen.getByRole('dialog', { name: 'Histórico de reajustes' })).toHaveTextContent('Papel subiu');
  });

  it('pauses the store with the notice customers will see', async () => {
    const { repository, user } = renderPanel('#configuracoes');

    await user.click(screen.getByRole('checkbox', { name: 'Loja pausada para novos pedidos' }));
    await user.click(screen.getByRole('button', { name: 'Salvar configurações' }));

    expect(repository.savedData.settings.isPaused).toBe(true);
    expect(screen.getByRole('status')).toHaveTextContent('Loja pausada.');
  });
});

describe('admin panel sign-out', () => {
  function renderPanelWithSession(signOut: () => Promise<void>) {
    const services = {
      ...createAdminServices(new InMemoryAdminRepository(), fakeImageReader),
      session: { currentEmail: () => 'atelie@exemplo.com.br', signOut: vi.fn(signOut) },
      goToLogin: vi.fn(),
    };
    render(<AdminPanel services={services} />);
    return { services, user: userEvent.setup() };
  }

  it('ends the session once and only then goes to the login', async () => {
    let finishSignOut: () => void = () => undefined;
    const { services, user } = renderPanelWithSession(
      () =>
        new Promise<void>((resolve) => {
          finishSignOut = resolve;
        }),
    );

    await user.click(screen.getByRole('button', { name: 'Sair' }));
    await user.click(screen.getByRole('button', { name: 'Sair' }));
    expect(services.session.signOut).toHaveBeenCalledTimes(1);
    expect(services.goToLogin).not.toHaveBeenCalled();

    finishSignOut();
    await waitFor(() => {
      expect(services.goToLogin).toHaveBeenCalledTimes(1);
    });
  });

  it('stays in the panel and says so when the session could not be ended', async () => {
    const { services, user } = renderPanelWithSession(() =>
      Promise.reject(new AppError('network_failed', 'Não foi possível conectar ao servidor da loja.')),
    );

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Não foi possível conectar ao servidor da loja.',
    );
    expect(services.goToLogin).not.toHaveBeenCalled();
  });
});
