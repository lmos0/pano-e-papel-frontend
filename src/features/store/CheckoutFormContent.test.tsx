import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toProductId } from '../../domain/catalog';
import { toCents } from '../../domain/money';
import { CATALOG } from '../../infrastructure/seed/catalogSeed';
import { createFakeStoreGateway } from '../../test/fakes';
import { CheckoutFormContent } from './CheckoutFormContent';
import type { AddressLookup, AddressSuggestion, ShippingQuoteResult } from './ports';

const SHIPPING_QUOTE: ShippingQuoteResult = {
  destinationCep: '01310-100',
  productionDays: 5,
  options: [
    {
      serviceId: 'pac',
      serviceName: 'PAC',
      companyName: 'Correios',
      priceCents: toCents(2190),
      carrierDays: 6,
      productionDays: 5,
      totalBusinessDays: 11,
      estimatedDeliveryDate: '2026-12-29',
      source: 'fallback_table',
    },
  ],
};

const PAULISTA: AddressSuggestion = {
  street: 'Avenida Paulista',
  district: 'Bela Vista',
  city: 'São Paulo',
  uf: 'SP',
};

function fakeAddressLookup(answer: () => Promise<AddressSuggestion | null>) {
  const findByCep = vi.fn<AddressLookup['findByCep']>(answer);
  return { findByCep };
}

function renderCheckout(addressLookup: AddressLookup) {
  const user = userEvent.setup();
  const gateway = createFakeStoreGateway(new Promise(() => undefined), {
    quoteShipping: () => Promise.resolve(SHIPPING_QUOTE),
  });
  render(
    <CheckoutFormContent
      titleId="checkout"
      lines={[{ key: 'flor|', productId: toProductId('flor'), quantity: 1, note: '' }]}
      subtotal={toCents(7500)}
      gateway={gateway}
      addressLookup={addressLookup}
      findProduct={(productId) => CATALOG.products.find((product) => product.id === productId)}
      onCreated={() => undefined}
    />,
  );
  return { user };
}

async function quoteShippingFor(user: ReturnType<typeof userEvent.setup>, cep: string) {
  await user.clear(screen.getByLabelText('CEP de entrega'));
  await user.type(screen.getByLabelText('CEP de entrega'), cep);
  await user.click(screen.getByRole('button', { name: 'Calcular frete' }));
}

describe('checkout address from the CEP', () => {
  it('fills the street, district, city and state when shipping is quoted, keeping the number', async () => {
    const { user } = renderCheckout(fakeAddressLookup(() => Promise.resolve(PAULISTA)));
    await user.type(screen.getByLabelText('Número'), '1000');

    await quoteShippingFor(user, '01310-100');

    expect(await screen.findByDisplayValue('Avenida Paulista')).toBeInTheDocument();
    expect(screen.getByLabelText('Bairro')).toHaveValue('Bela Vista');
    expect(screen.getByLabelText('Cidade')).toHaveValue('São Paulo');
    expect(screen.getByLabelText('UF')).toHaveValue('SP');
    expect(screen.getByLabelText('Número')).toHaveValue('1000');
    expect(screen.getByRole('status')).toHaveTextContent('Preenchemos o endereço pelo CEP');
    expect(screen.getByText('Correios · PAC')).toBeInTheDocument();
  });

  it('asks for the address when the CEP does not exist', async () => {
    const { user } = renderCheckout(fakeAddressLookup(() => Promise.resolve(null)));

    await quoteShippingFor(user, '99999-999');

    expect(
      await screen.findByText('Não encontramos esse CEP. Preencha o endereço abaixo.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Rua')).toHaveValue('');
  });

  it('still quotes shipping when the address lookup is unavailable', async () => {
    const { user } = renderCheckout(fakeAddressLookup(() => Promise.reject(new Error('ViaCEP down.'))));

    await quoteShippingFor(user, '01310-100');

    expect(await screen.findByText('Correios · PAC')).toBeInTheDocument();
    expect(screen.getByLabelText('Rua')).toHaveValue('');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps the customer corrections when shipping is quoted again for the same CEP', async () => {
    const addressLookup = fakeAddressLookup(() => Promise.resolve(PAULISTA));
    const { user } = renderCheckout(addressLookup);
    await quoteShippingFor(user, '01310-100');
    await screen.findByDisplayValue('Avenida Paulista');

    await user.clear(screen.getByLabelText('Rua'));
    await user.type(screen.getByLabelText('Rua'), 'Alameda Santos');
    await user.click(screen.getByRole('button', { name: 'Calcular frete' }));

    expect(await screen.findByText('Correios · PAC')).toBeInTheDocument();
    expect(screen.getByLabelText('Rua')).toHaveValue('Alameda Santos');
    expect(addressLookup.findByCep).toHaveBeenCalledTimes(1);
  });
});
