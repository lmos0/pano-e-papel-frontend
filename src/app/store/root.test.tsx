import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { ErrorBoundary } from './root';

function BrokenPage(): never {
  throw new Error('Render failed.');
}

describe('store error pages', () => {
  it('tells the visitor a missing page was not found and links back to the store', async () => {
    const Store = createRoutesStub([{ path: '/', Component: () => null, ErrorBoundary }]);

    render(<Store initialEntries={['/admin/']} />);

    expect(await screen.findByText('Não encontramos esta página.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para a loja' })).toHaveAttribute('href', '/');
  });

  it('offers to try again when a page fails to render', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const Store = createRoutesStub([{ path: '/', Component: BrokenPage, ErrorBoundary }]);

    render(<Store initialEntries={['/']} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado ao abrir esta página.');
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
