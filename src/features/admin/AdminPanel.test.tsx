import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createAdminServices, InMemoryAdminRepository } from '../../test/fakes';
import { AdminPanel } from './AdminPanel';

function renderPanel(hash: string) {
  window.history.replaceState(null, '', hash === '' ? window.location.pathname : hash);
  const repository = new InMemoryAdminRepository();
  render(<AdminPanel services={createAdminServices(repository)} />);
  return { repository, user: userEvent.setup() };
}

function savedProduct(repository: InMemoryAdminRepository, productId: string) {
  return repository.savedData.products.find((product) => product.id === productId);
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

  it('moves an order forward and tells who will be notified', async () => {
    const { repository, user } = renderPanel('#pedidos');

    await user.click(screen.getByRole('button', { name: 'Abrir pedido #1048' }));
    const drawer = screen.getByRole('dialog', { name: '#1048' });
    await user.selectOptions(within(drawer).getByLabelText('Alterar status'), 'Em produção');
    await user.click(within(drawer).getByRole('button', { name: 'Salvar alterações' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Pedido #1048: Em produção. Ana será avisada por e-mail.',
    );
    expect(repository.savedData.orders.find((order) => order.id === '#1048')?.status).toBe('inProduction');
  });

  it('does not show more Instagram posts than the site has room for', async () => {
    const { repository, user } = renderPanel('#instagram');
    const before = repository.savedData.instagramPosts;

    await user.click(screen.getByRole('button', { name: /Metal repuxado: a joaninha/ }));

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
});
