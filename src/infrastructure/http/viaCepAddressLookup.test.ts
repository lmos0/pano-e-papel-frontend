import { createViaCepAddressLookup } from './viaCepAddressLookup';

function respondWith(body: unknown, status = 200) {
  return vi.fn<typeof fetch>(() => Promise.resolve(new Response(JSON.stringify(body), { status })));
}

const PAULISTA = {
  cep: '01310-100',
  logradouro: 'Avenida Paulista',
  complemento: 'de 612 a 1510 - lado par',
  bairro: 'Bela Vista',
  localidade: 'São Paulo',
  uf: 'SP',
  ibge: '3550308',
};

describe('ViaCEP address lookup', () => {
  it('suggests the street, district, city and state of an existing CEP', async () => {
    const fetchFunction = respondWith(PAULISTA);

    const suggestion = await createViaCepAddressLookup(fetchFunction).findByCep('01310100');

    expect(suggestion).toEqual({
      street: 'Avenida Paulista',
      district: 'Bela Vista',
      city: 'São Paulo',
      uf: 'SP',
    });
  });

  it('asks ViaCEP without cookies, which its open CORS policy would refuse', async () => {
    const fetchFunction = respondWith(PAULISTA);

    await createViaCepAddressLookup(fetchFunction).findByCep('01310100');

    const [url, init] = fetchFunction.mock.calls[0] ?? [];
    expect(url instanceof URL ? url.href : url).toBe('https://viacep.com.br/ws/01310100/json/');
    expect(init?.credentials).toBe('omit');
  });

  it('answers null for a well-formed CEP that does not exist', async () => {
    const suggestion = await createViaCepAddressLookup(respondWith({ erro: 'true' })).findByCep('99999999');

    expect(suggestion).toBeNull();
  });

  it('answers null without calling ViaCEP when the CEP does not have 8 digits', async () => {
    const fetchFunction = respondWith(PAULISTA);

    const suggestion = await createViaCepAddressLookup(fetchFunction).findByCep('0131');

    expect(suggestion).toBeNull();
    expect(fetchFunction).not.toHaveBeenCalled();
  });

  it('fails when ViaCEP answers with an error status', async () => {
    const lookup = createViaCepAddressLookup(respondWith({}, 500));

    await expect(lookup.findByCep('01310100')).rejects.toThrow('Não foi possível buscar o endereço');
  });

  it('fails instead of suggesting an address it could not read', async () => {
    const lookup = createViaCepAddressLookup(respondWith({ ...PAULISTA, uf: 'XX' }));

    await expect(lookup.findByCep('01310100')).rejects.toThrow('Não foi possível buscar o endereço');
  });
});
