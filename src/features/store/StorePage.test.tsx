import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { toProductId, type Catalog } from '../../domain/catalog';
import { CATALOG } from '../../infrastructure/seed/catalogSeed';
import { createFakeStoreGateway, createStoreServices, InMemoryCartRepository } from '../../test/fakes';
import type { StoreCatalogSnapshot, StoreGateway } from './ports';
import { StorePage } from './StorePage';

const COPYRIGHT_YEAR = 2026;

function renderStore(cartRepository = new InMemoryCartRepository()) {
  const user = userEvent.setup();
  render(<StorePage services={createStoreServices(cartRepository)} copyrightYear={COPYRIGHT_YEAR} />);
  return { user, cartRepository };
}

const LIVE_FLOWER_ID = toProductId('22222222-2222-4222-8222-222222222208');

/** The backend's catalog: same pieces as the bundled one, but with the backend's own ids. */
const LIVE_CATALOG: Catalog = {
  ...CATALOG,
  products: CATALOG.products.map((product) =>
    product.id === toProductId('flor') ? { ...product, id: LIVE_FLOWER_ID } : product,
  ),
};

const LIVE_SNAPSHOT: StoreCatalogSnapshot = {
  catalog: LIVE_CATALOG,
  store: { acceptingOrders: true, availability: 'open', pausedMessage: '' },
};

function renderStoreWithBackend(gateway: StoreGateway) {
  const user = userEvent.setup();
  const cartRepository = new InMemoryCartRepository();
  render(
    <StorePage services={createStoreServices(cartRepository, gateway)} copyrightYear={COPYRIGHT_YEAR} />,
  );
  return { user, cartRepository };
}

describe('store page', () => {
  it('adds a ready-made piece straight to the bag and confirms it', async () => {
    const { user, cartRepository } = renderStore();

    await user.click(screen.getByRole('button', { name: 'Colocar na sacola: Flores de papel (trio)' }));

    expect(screen.getByRole('button', { name: 'Abrir sacola (1 peça)' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Flores de papel (trio) adicionado à sacola');
    expect(cartRepository.savedCart).toEqual([expect.objectContaining({ productId: 'flor', quantity: 1 })]);
  });

  it('asks for the personalization before adding a customizable piece', async () => {
    const { user, cartRepository } = renderStore();

    await user.click(screen.getByRole('button', { name: 'Personalizar: Topper com nome em arame' }));
    const dialog = screen.getByRole('dialog', { name: 'Topper com nome em arame' });
    await user.click(within(dialog).getByRole('button', { name: 'Adicionar à sacola' }));

    expect(within(dialog).getByRole('alert')).toHaveTextContent('Escreva a personalização para continuar.');
    expect(cartRepository.savedCart).toEqual([]);

    await user.type(within(dialog).getByLabelText('Nome no topper'), 'Malu');
    await user.click(within(dialog).getByRole('button', { name: 'Aumentar' }));
    await user.click(within(dialog).getByRole('button', { name: 'Adicionar à sacola' }));

    expect(cartRepository.savedCart).toEqual([
      expect.objectContaining({ productId: 'topper-nome', quantity: 2, note: 'Malu' }),
    ]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the bag subtotal and removes a line when its quantity reaches zero', async () => {
    const { user } = renderStore();
    await user.click(screen.getByRole('button', { name: 'Colocar na sacola: Flores de papel (trio)' }));
    await user.click(screen.getByRole('button', { name: 'Colocar na sacola: Flores de papel (trio)' }));

    await user.click(screen.getByRole('button', { name: 'Abrir sacola (2 peças)' }));
    const bag = screen.getByRole('complementary', { name: 'Sua sacolinha' });
    expect(within(bag).getByText(/R\$\s150,00/, { selector: 'strong' })).toBeInTheDocument();

    await user.click(
      within(bag).getByRole('button', { name: 'Diminuir quantidade de Flores de papel (trio)' }),
    );
    await user.click(
      within(bag).getByRole('button', { name: 'Diminuir quantidade de Flores de papel (trio)' }),
    );

    expect(within(bag).getByText('Sua sacolinha ainda está vazia.')).toBeInTheDocument();
    expect(within(bag).getByRole('button', { name: 'Finalizar pedido' })).toBeDisabled();
  });

  it('filters the shop by category', async () => {
    const { user } = renderStore();

    await user.click(screen.getByRole('button', { name: 'Tecido' }));

    expect(screen.getByText('2 pecinhas')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Flores de papel/ })).not.toBeInTheDocument();
  });

  it('keeps lines of products that are still in the catalog when it loads the saved bag', () => {
    renderStore(
      new InMemoryCartRepository([
        { key: 'flor|', productId: toProductId('flor'), quantity: 3, note: '' },
        { key: 'gone|', productId: toProductId('produto-antigo'), quantity: 1, note: '' },
      ]),
    );

    expect(screen.getByRole('button', { name: 'Abrir sacola (3 peças)' })).toBeInTheDocument();
  });

  it('does not let the placeholder catalog into the bag while the backend catalog is loading', async () => {
    const { user, cartRepository } = renderStoreWithBackend(
      createFakeStoreGateway(new Promise(() => undefined)),
    );

    await user.click(screen.getByRole('button', { name: 'Colocar na sacola: Flores de papel (trio)' }));

    expect(screen.getByRole('status')).toHaveTextContent('a loja ainda está carregando os produtos');
    expect(cartRepository.savedCart).toEqual([]);
  });

  it('asks to reload instead of selling placeholder pieces when the backend catalog fails', async () => {
    const { user, cartRepository } = renderStoreWithBackend(
      createFakeStoreGateway(Promise.reject(new Error('Backend down.'))),
    );

    await act(() => Promise.resolve());
    await user.click(screen.getByRole('button', { name: 'Colocar na sacola: Flores de papel (trio)' }));

    expect(screen.getByRole('status')).toHaveTextContent('Recarregue a página para continuar');
    expect(cartRepository.savedCart).toEqual([]);
  });

  it('puts the backend product id in the bag once the backend catalog has loaded', async () => {
    const { user, cartRepository } = renderStoreWithBackend(
      createFakeStoreGateway(Promise.resolve(LIVE_SNAPSHOT)),
    );

    await act(() => Promise.resolve());
    await user.click(screen.getByRole('button', { name: 'Colocar na sacola: Flores de papel (trio)' }));

    expect(cartRepository.savedCart).toEqual([expect.objectContaining({ productId: LIVE_FLOWER_ID })]);
  });

  it('pre-renders an empty bag and shows the saved one once the page hydrates', async () => {
    const cartRepository = new InMemoryCartRepository([
      { key: 'flor|', productId: toProductId('flor'), quantity: 2, note: '' },
    ]);
    const page = <StorePage services={createStoreServices(cartRepository)} copyrightYear={COPYRIGHT_YEAR} />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(page);
    document.body.append(container);
    const prerendered = within(container);
    expect(prerendered.getByRole('button', { name: 'Abrir sacola (0 peças)' })).toBeInTheDocument();

    const onRecoverableError = vi.fn();
    const root = await act(() => hydrateRoot(container, page, { onRecoverableError }));

    expect(prerendered.getByRole('button', { name: 'Abrir sacola (2 peças)' })).toBeInTheDocument();
    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('links the footer WhatsApp contact to the studio number', () => {
    renderStore();

    const footer = screen.getByRole('contentinfo');
    const whatsAppLink = within(footer).getByRole('link', { name: 'WhatsApp: (34) 99945-9555' });
    expect(whatsAppLink).toHaveAttribute('href', 'https://wa.me/5534999459555');
    expect(whatsAppLink).toHaveAttribute('target', '_blank');
    expect(whatsAppLink).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
