import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toProductId } from '../../domain/catalog';
import { createStoreServices, InMemoryCartRepository } from '../../test/fakes';
import { StorePage } from './StorePage';

function renderStore(cartRepository = new InMemoryCartRepository()) {
  const user = userEvent.setup();
  render(<StorePage services={createStoreServices(cartRepository)} />);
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
});
