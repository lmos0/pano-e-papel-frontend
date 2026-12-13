import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { toCents } from '../../../domain/money';
import {
  DEFAULT_ADMIN_SHIPPING_CONFIG,
  type CustomShippingMethod,
  type SyncFallbackShippingResult,
} from '../../../domain/shippingConfig';
import { CATALOG } from '../../../infrastructure/seed/catalogSeed';
import { createSampleAdminData } from '../../../infrastructure/storage/localAdminRepository';
import { ApiError } from '../../../shared/errors';
import {
  createAdminServices,
  createFakeAdminGateway,
  fakeImageReader,
  InMemoryAdminRepository,
} from '../../../test/fakes';
import { AdminPanel } from '../AdminPanel';
import type { AdminGateway } from '../ports';

function renderShippingPanel(gateway?: AdminGateway) {
  window.history.replaceState(null, '', '#frete');
  const repository = new InMemoryAdminRepository();
  const baseServices = createAdminServices(repository, fakeImageReader);
  render(<AdminPanel services={gateway === undefined ? baseServices : { ...baseServices, gateway }} />);
  return { repository, user: userEvent.setup() };
}

describe('admin shipping view', () => {
  it('toggles Melhor Envio, saves studio pickup with address, and saves the Correios fallback table', async () => {
    const { repository, user } = renderShippingPanel();

    expect(screen.getByRole('heading', { level: 1, name: 'Frete' })).toBeInTheDocument();
    expect(screen.getByText('Não conectado')).toBeInTheDocument();
    expect(screen.getByText('Em uso')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Usar cotação automática do Melhor Envio' }));
    expect(repository.savedData.shipping.melhorEnvioEnabled).toBe(false);

    // Pickup: rejects incomplete address before saving, then saves when filled.
    await user.click(screen.getByRole('checkbox', { name: 'Oferecer retirada no ateliê no checkout' }));
    await user.click(screen.getByRole('checkbox', { name: 'Informar endereço de retirada' }));
    await user.click(screen.getByRole('button', { name: 'Salvar retirada' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe um CEP de retirada com 8 dígitos.');
    expect(repository.savedData.shipping.pickup.enabled).toBe(false);

    await user.type(screen.getByLabelText('CEP de retirada'), '30130-151');
    await user.type(screen.getByLabelText('Bairro'), 'Savassi');
    await user.type(screen.getByLabelText('Rua'), 'Rua Pernambuco');
    await user.type(screen.getByLabelText('Número'), '1000');
    await user.type(screen.getByLabelText('Cidade'), 'Belo Horizonte');
    await user.type(screen.getByLabelText(/Instruções para a cliente/), 'Combinar horário antes.');
    await user.click(screen.getByRole('button', { name: 'Salvar retirada' }));

    expect(repository.savedData.shipping.pickup).toMatchObject({
      enabled: true,
      instructions: 'Combinar horário antes.',
      address: {
        cep: '30130151',
        street: 'Rua Pernambuco',
        number: '1000',
        district: 'Savassi',
        city: 'Belo Horizonte',
        uf: 'MG',
      },
    });

    // Fallback table: rejects invalid weight step, then saves valid updates.
    const weightField = screen.getByLabelText(/Faixa de peso adicional/);
    await user.clear(weightField);
    await user.type(weightField, '50');
    await user.click(screen.getByRole('button', { name: 'Salvar tabela dos Correios' }));
    expect(screen.getByRole('alert')).toHaveTextContent('100 g e 30000 g');

    await user.clear(weightField);
    await user.type(weightField, '1000');
    const pacSudeste = screen.getByLabelText('PAC valor base Sudeste (SP, RJ, ES, MG)');
    await user.clear(pacSudeste);
    await user.type(pacSudeste, '25.50');
    await user.click(screen.getByRole('button', { name: 'Salvar tabela dos Correios' }));

    expect(repository.savedData.shipping.fallbackTable.weightStepGrams).toBe(1000);
    expect(repository.savedData.shipping.fallbackTable.regions[0]?.pacBaseCents).toBe(2550);
  });

  it('creates, edits, toggles, and removes a custom shipping method with CEP range validation', async () => {
    const { repository, user } = renderShippingPanel();

    const [newButton] = screen.getAllByRole('button', { name: 'Nova modalidade' });
    if (newButton === undefined) throw new Error('Expected Nova modalidade button');
    await user.click(newButton);
    const drawer = screen.getByRole('dialog', { name: 'Nova modalidade de frete' });

    await user.type(within(drawer).getByLabelText('Nome exibido no checkout'), 'Motoboy BH');
    const priceInput = within(drawer).getByLabelText(/Valor/);
    await user.clear(priceInput);
    await user.type(priceInput, '18.00');
    await user.click(within(drawer).getByRole('button', { name: 'Adicionar faixa de CEP' }));
    await user.type(within(drawer).getByLabelText('CEP inicial 1'), '30999-999');
    await user.type(within(drawer).getByLabelText('CEP final 1'), '30000-000');
    await user.click(within(drawer).getByRole('button', { name: 'Criar modalidade' }));

    expect(within(drawer).getByRole('alert')).toHaveTextContent(
      'O CEP inicial precisa ser menor ou igual ao CEP final.',
    );
    expect(repository.savedData.shipping.customMethods).toHaveLength(0);

    await user.clear(within(drawer).getByLabelText('CEP inicial 1'));
    await user.type(within(drawer).getByLabelText('CEP inicial 1'), '30000-000');
    await user.clear(within(drawer).getByLabelText('CEP final 1'));
    await user.type(within(drawer).getByLabelText('CEP final 1'), '30999-999');
    await user.click(within(drawer).getByRole('button', { name: 'Criar modalidade' }));

    expect(repository.savedData.shipping.customMethods).toHaveLength(1);
    expect(repository.savedData.shipping.customMethods[0]).toMatchObject({
      name: 'Motoboy BH',
      priceCents: 1800,
      cepRanges: [{ start: '30000000', end: '30999999' }],
      enabled: true,
    });
    expect(screen.getByText('30000-000 a 30999-999')).toBeInTheDocument();

    // Toggle inactive
    await user.click(screen.getByRole('checkbox', { name: 'Ativar Motoboy BH no checkout' }));
    expect(repository.savedData.shipping.customMethods[0]?.enabled).toBe(false);

    // Edit existing method
    await user.click(screen.getByRole('button', { name: 'Editar Motoboy BH' }));
    const editDrawer = screen.getByRole('dialog', { name: 'Motoboy BH' });
    const nameField = within(editDrawer).getByLabelText('Nome exibido no checkout');
    await user.clear(nameField);
    await user.type(nameField, 'Motoboy Centro');
    await user.click(within(editDrawer).getByRole('button', { name: 'Salvar modalidade' }));
    expect(repository.savedData.shipping.customMethods[0]?.name).toBe('Motoboy Centro');

    // Remove only after confirmation
    await user.click(screen.getByRole('button', { name: 'Remover Motoboy Centro' }));
    const confirmDialog = screen.getByRole('dialog', { name: 'Remover “Motoboy Centro”?' });
    await user.click(within(confirmDialog).getByRole('button', { name: 'Remover modalidade' }));
    expect(repository.savedData.shipping.customMethods).toHaveLength(0);
  });

  it('prevents double submits and keeps the drawer open when the backend rejects a save', async () => {
    const sample = {
      ...createSampleAdminData(CATALOG),
      shipping: { ...DEFAULT_ADMIN_SHIPPING_CONFIG, melhorEnvioConfigured: true },
    };
    let resolveCreate: (value: CustomShippingMethod) => void = () => undefined;
    const createShippingMethod = vi
      .fn<AdminGateway['createShippingMethod']>()
      .mockImplementationOnce(
        () =>
          new Promise<CustomShippingMethod>((resolve) => {
            resolveCreate = resolve;
          }),
      )
      .mockRejectedValueOnce(new ApiError(409, 'MAX_SHIPPING_METHODS_REACHED', 'Limite atingido.'));

    const gateway = createFakeAdminGateway({
      fetchSessionEmail: () => Promise.resolve('atelie@panoepapel.com.br'),
      loadAll: () => Promise.resolve(sample),
      createShippingMethod,
    });

    const { user } = renderShippingPanel(gateway);
    expect(await screen.findByText('Conectado')).toBeInTheDocument();

    const [newButton] = screen.getAllByRole('button', { name: 'Nova modalidade' });
    if (newButton === undefined) throw new Error('Expected Nova modalidade button');
    await user.click(newButton);

    const drawer = screen.getByRole('dialog', { name: 'Nova modalidade de frete' });
    await user.type(within(drawer).getByLabelText('Nome exibido no checkout'), 'Entrega Expressa');
    const submitButton = within(drawer).getByRole('button', { name: 'Criar modalidade' });
    await user.click(submitButton);
    await user.click(submitButton);

    expect(createShippingMethod).toHaveBeenCalledTimes(1);
    expect(submitButton).toBeDisabled();

    resolveCreate({
      id: 'method-uuid-1',
      name: 'Entrega Expressa',
      description: null,
      priceCents: toCents(0),
      carrierDays: 1,
      cepRanges: [],
      enabled: true,
      position: 0,
      createdAt: '2026-12-13T10:00:00.000Z',
      updatedAt: '2026-12-13T10:00:00.000Z',
    });

    expect(await screen.findByRole('button', { name: 'Entrega Expressa' })).toBeInTheDocument();

    // Second creation fails on the backend: shows server message and keeps drawer open.
    await user.click(newButton);
    const secondDrawer = screen.getByRole('dialog', { name: 'Nova modalidade de frete' });
    await user.type(within(secondDrawer).getByLabelText('Nome exibido no checkout'), 'Outra entrega');
    await user.click(within(secondDrawer).getByRole('button', { name: 'Criar modalidade' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Limite atingido.');
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Nova modalidade de frete' })).toBeInTheDocument();
    });
  });

  it('syncs the fallback table with Correios counter rates after confirmation and handles errors', async () => {
    const sample = {
      ...createSampleAdminData(CATALOG),
      shipping: { ...DEFAULT_ADMIN_SHIPPING_CONFIG, melhorEnvioConfigured: true },
    };
    const syncedTable = {
      ...sample.shipping.fallbackTable,
      weightStepGrams: 750,
      extraWeightStepCents: toCents(490),
      regions: sample.shipping.fallbackTable.regions.map((rule) =>
        rule.region === 'sudeste' ? { ...rule, pacBaseCents: toCents(2_980), pacDays: 5 } : rule,
      ),
    };
    const syncedConfig = { ...sample.shipping, fallbackTable: syncedTable };
    let resolveSync: (value: SyncFallbackShippingResult) => void = () => undefined;
    const syncFallbackTable = vi
      .fn<AdminGateway['syncFallbackTable']>()
      .mockImplementationOnce(
        () =>
          new Promise<SyncFallbackShippingResult>((resolve) => {
            resolveSync = resolve;
          }),
      )
      .mockRejectedValueOnce(new ApiError(502, 'SHIPPING_QUOTE_FAILED', 'Melhor Envio indisponível.'));

    const gateway = createFakeAdminGateway({
      fetchSessionEmail: () => Promise.resolve('atelie@panoepapel.com.br'),
      loadAll: () => Promise.resolve(sample),
      syncFallbackTable,
    });

    const { user } = renderShippingPanel(gateway);
    expect(await screen.findByText('Conectado')).toBeInTheDocument();

    // When Melhor Envio is active and connected, the fallback table starts collapsed as a backup plan.
    expect(screen.getByText('Plano B')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Faixa de peso adicional/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver e editar' }));

    // Rejects invalid weight step before opening confirmation.
    const weightField = screen.getByLabelText(/Faixa de peso adicional/);
    await user.clear(weightField);
    await user.type(weightField, '50');
    await user.click(screen.getByRole('button', { name: 'Atualizar pelos Correios' }));
    expect(screen.getByRole('alert')).toHaveTextContent('100 g e 30000 g');
    expect(syncFallbackTable).not.toHaveBeenCalled();

    // Valid weight step opens confirmation and calls backend with apply=true.
    await user.clear(weightField);
    await user.type(weightField, '750');
    await user.click(screen.getByRole('button', { name: 'Atualizar pelos Correios' }));
    const confirmDialog = screen.getByRole('dialog', {
      name: 'Atualizar tabela com os valores dos Correios?',
    });
    await user.click(within(confirmDialog).getByRole('button', { name: 'Atualizar tabela' }));

    expect(syncFallbackTable).toHaveBeenCalledWith(
      { weightStepGrams: 750, apply: true },
      expect.any(AbortSignal),
    );
    expect(screen.getByRole('button', { name: 'Consultando Correios…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Salvar tabela dos Correios' })).toBeDisabled();

    resolveSync({
      applied: true,
      originCep: '30130151',
      fallbackTable: syncedTable,
      config: syncedConfig,
    });

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Tabela atualizada com os valores cheios dos Correios (origem CEP 30130-151).',
    );
    expect(screen.getByLabelText('PAC valor base Sudeste (SP, RJ, ES, MG)')).toHaveValue(29.8);
    expect(screen.getByLabelText(/Valor por faixa extra de peso/)).toHaveValue(4.9);

    // Server error surfaces message and re-enables sync.
    await user.click(screen.getByRole('button', { name: 'Atualizar pelos Correios' }));
    const retryDialog = screen.getByRole('dialog', {
      name: 'Atualizar tabela com os valores dos Correios?',
    });
    await user.click(within(retryDialog).getByRole('button', { name: 'Atualizar tabela' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Melhor Envio indisponível.');
    expect(screen.getByRole('button', { name: 'Atualizar pelos Correios' })).toBeEnabled();
  });

  it('disables Correios sync with an explanation when Melhor Envio is not configured on the server', async () => {
    const sample = {
      ...createSampleAdminData(CATALOG),
      shipping: { ...DEFAULT_ADMIN_SHIPPING_CONFIG, melhorEnvioConfigured: false },
    };
    const gateway = createFakeAdminGateway({
      fetchSessionEmail: () => Promise.resolve('atelie@panoepapel.com.br'),
      loadAll: () => Promise.resolve(sample),
    });

    renderShippingPanel(gateway);
    expect(await screen.findByText('Não conectado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Atualizar pelos Correios' })).toBeDisabled();
    expect(
      screen.getByText(/A conta do Melhor Envio precisa estar conectada ao site para puxar os valores dos Correios/),
    ).toBeInTheDocument();
  });

  it('expands the fallback table automatically when Melhor Envio is disabled', async () => {
    const sample = {
      ...createSampleAdminData(CATALOG),
      shipping: { ...DEFAULT_ADMIN_SHIPPING_CONFIG, melhorEnvioEnabled: true, melhorEnvioConfigured: true },
    };
    const gateway = createFakeAdminGateway({
      fetchSessionEmail: () => Promise.resolve('atelie@panoepapel.com.br'),
      loadAll: () => Promise.resolve(sample),
      patchShippingSettings: (patch) =>
        Promise.resolve({ ...sample.shipping, ...patch }),
    });

    const { user } = renderShippingPanel(gateway);
    expect(await screen.findByText('Plano B')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar tabela dos Correios' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Usar cotação automática do Melhor Envio' }));

    expect(await screen.findByText('Em uso')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Salvar tabela dos Correios' })).toBeInTheDocument();
  });
});
