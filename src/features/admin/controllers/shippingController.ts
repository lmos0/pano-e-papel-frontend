import { useEffect, useRef, useState } from 'react';
import {
  canAddCustomShippingMethod,
  formatCep,
  MAX_CUSTOM_SHIPPING_METHODS,
  nextCustomMethodPosition,
  type CustomShippingMethod,
  type CustomShippingMethodDraft,
  type FallbackTableConfig,
  type PickupConfig,
  type ShippingSettingsPatch,
} from '../../../domain/shippingConfig';
import { isAbortError, userErrorMessage } from '../../../shared/errors';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

const DEMO_SYNC_UNAVAILABLE_REASON =
  'A atualização automática pelos Correios fica disponível quando o painel está conectado à API.';
const TOKEN_MISSING_SYNC_UNAVAILABLE_REASON =
  'Configure o token do Melhor Envio no servidor para consultar os valores de balcão dos Correios.';

export interface ShippingController {
  readonly isSyncingFallback: boolean;
  readonly syncUnavailableReason: string | null;
  readonly toggleMelhorEnvio: (enabled: boolean) => Promise<boolean>;
  readonly saveFallbackTable: (fallbackTable: FallbackTableConfig) => Promise<boolean>;
  readonly requestFallbackSync: (weightStepGrams: number) => void;
  readonly savePickup: (pickup: PickupConfig) => Promise<boolean>;
  readonly openMethodEditor: (methodId: string | null) => void;
  readonly saveMethod: (methodId: string | null, draft: CustomShippingMethodDraft) => Promise<boolean>;
  readonly toggleMethod: (method: CustomShippingMethod, enabled: boolean) => Promise<boolean>;
  readonly requestMethodRemoval: (method: CustomShippingMethod) => void;
}

function buildLocalMethod(
  existing: CustomShippingMethod | undefined,
  draft: CustomShippingMethodDraft,
  methods: readonly CustomShippingMethod[],
  id: string,
  nowIso: string,
): CustomShippingMethod {
  return {
    id: existing?.id ?? id,
    name: draft.name,
    description: draft.description,
    priceCents: draft.priceCents,
    carrierDays: draft.carrierDays,
    cepRanges: draft.cepRanges,
    enabled: draft.enabled,
    position: existing?.position ?? nextCustomMethodPosition(methods),
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
}

function resolveSyncUnavailableReason(hasGateway: boolean, melhorEnvioConfigured: boolean): string | null {
  if (!hasGateway) return DEMO_SYNC_UNAVAILABLE_REASON;
  if (!melhorEnvioConfigured) return TOKEN_MISSING_SYNC_UNAVAILABLE_REASON;
  return null;
}

export function useShippingController({
  data,
  dispatch,
  overlays,
  services,
  notify,
  confirm,
  nextOpenCount,
}: ControllerDependencies): ShippingController {
  const { gateway } = services;
  const [isSyncingFallback, setIsSyncingFallback] = useState(false);
  const syncAbortRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      syncAbortRef.current?.abort();
    },
    [],
  );

  const syncUnavailableReason = resolveSyncUnavailableReason(
    gateway !== undefined,
    data.shipping.melhorEnvioConfigured,
  );

  async function patchSettings(
    patch: ShippingSettingsPatch,
    successMessage: string,
    errorFallback: string,
  ): Promise<boolean> {
    if (gateway === undefined) {
      dispatch({
        scope: 'shipping',
        type: 'shippingSettingsPatched',
        patch,
        updatedAt: services.clock.now().toISOString(),
      });
      notify(successMessage);
      return true;
    }
    try {
      const updated = await gateway.patchShippingSettings(patch);
      dispatch({ scope: 'shipping', type: 'shippingReplaced', shipping: updated });
      notify(successMessage);
      return true;
    } catch (error: unknown) {
      notify(userErrorMessage(error, errorFallback));
      return false;
    }
  }

  async function executeFallbackSync(weightStepGrams: number): Promise<void> {
    if (gateway === undefined || syncAbortRef.current !== null) return;
    const abortController = new AbortController();
    syncAbortRef.current = abortController;
    setIsSyncingFallback(true);
    try {
      const result = await gateway.syncFallbackTable(
        { weightStepGrams, apply: true },
        abortController.signal,
      );
      if (abortController.signal.aborted) return;
      dispatch({ scope: 'shipping', type: 'shippingReplaced', shipping: result.config });
      notify(
        `Tabela atualizada com os valores cheios dos Correios (origem CEP ${formatCep(result.originCep)}).`,
      );
    } catch (error: unknown) {
      if (isAbortError(error) || abortController.signal.aborted) return;
      notify(userErrorMessage(error, 'Não foi possível consultar os valores dos Correios agora.'));
    } finally {
      if (syncAbortRef.current === abortController) {
        syncAbortRef.current = null;
        setIsSyncingFallback(false);
      }
    }
  }

  function requestFallbackSync(weightStepGrams: number): void {
    if (syncUnavailableReason !== null || syncAbortRef.current !== null) return;
    confirm({
      title: 'Atualizar tabela com os valores dos Correios?',
      text: `Vamos consultar os valores cheios de balcão dos Correios (PAC e SEDEX, sem o desconto do Melhor Envio) para as 5 regiões usando a faixa de ${weightStepGrams} g. Os valores atuais da tabela serão substituídos, e você pode ajustar qualquer campo depois.`,
      confirmLabel: 'Atualizar tabela',
      onConfirm: () => {
        void executeFallbackSync(weightStepGrams);
      },
    });
  }

  return {
    isSyncingFallback,
    syncUnavailableReason,

    toggleMelhorEnvio: (enabled) =>
      patchSettings(
        { melhorEnvioEnabled: enabled },
        enabled
          ? 'Cotação automática do Melhor Envio ativada.'
          : 'Cotação automática desativada. O checkout usa a tabela própria.',
        'Não foi possível atualizar a cotação automática.',
      ),

    saveFallbackTable: (fallbackTable) =>
      patchSettings(
        { fallbackTable },
        'Tabela própria dos Correios salva.',
        'Não foi possível salvar a tabela dos Correios.',
      ),

    requestFallbackSync,

    savePickup: (pickup) =>
      patchSettings(
        { pickup },
        pickup.enabled
          ? 'Retirada no ateliê salva e ativa no checkout.'
          : 'Configurações de retirada salvas.',
        'Não foi possível salvar as configurações de retirada.',
      ),

    openMethodEditor: (methodId) => {
      if (methodId === null && !canAddCustomShippingMethod(data.shipping.customMethods)) {
        notify(`É possível cadastrar no máximo ${MAX_CUSTOM_SHIPPING_METHODS} modalidades próprias.`);
        return;
      }
      overlays.openDrawer({ kind: 'shippingMethodEditor', methodId, openCount: nextOpenCount() });
    },

    saveMethod: async (methodId, draft) => {
      const isNew = methodId === null;
      const successMessage = isNew ? 'Modalidade de frete criada.' : 'Modalidade de frete salva.';
      if (gateway === undefined) {
        const nowIso = services.clock.now().toISOString();
        const existing =
          methodId === null
            ? undefined
            : data.shipping.customMethods.find((method) => method.id === methodId);
        const saved = buildLocalMethod(
          existing,
          draft,
          data.shipping.customMethods,
          `frete-${services.idGenerator.uniqueSuffix()}`,
          nowIso,
        );
        dispatch({ scope: 'shipping', type: 'shippingMethodSaved', method: saved });
        overlays.closeDrawer();
        notify(successMessage);
        return true;
      }
      try {
        const saved = isNew
          ? await gateway.createShippingMethod(draft)
          : await gateway.updateShippingMethod(methodId, draft);
        dispatch({ scope: 'shipping', type: 'shippingMethodSaved', method: saved });
        overlays.closeDrawer();
        notify(successMessage);
        return true;
      } catch (error: unknown) {
        notify(userErrorMessage(error, 'Não foi possível salvar a modalidade de frete.'));
        return false;
      }
    },

    toggleMethod: async (method, enabled) => {
      const successMessage = enabled
        ? `“${method.name}” agora aparece no checkout.`
        : `“${method.name}” foi desativada no checkout.`;
      if (gateway === undefined) {
        dispatch({
          scope: 'shipping',
          type: 'shippingMethodSaved',
          method: { ...method, enabled, updatedAt: services.clock.now().toISOString() },
        });
        notify(successMessage);
        return true;
      }
      try {
        const saved = await gateway.toggleShippingMethod(method.id, enabled);
        dispatch({ scope: 'shipping', type: 'shippingMethodSaved', method: saved });
        notify(successMessage);
        return true;
      } catch (error: unknown) {
        notify(userErrorMessage(error, 'Não foi possível alterar o status da modalidade.'));
        return false;
      }
    },

    requestMethodRemoval: (method) => {
      confirm({
        title: `Remover “${method.name}”?`,
        text: 'Essa modalidade deixa de aparecer no checkout. Pedidos já feitos não são alterados.',
        confirmLabel: 'Remover modalidade',
        onConfirm: () => {
          if (gateway !== undefined) {
            runGatewayAction(
              gateway.deleteShippingMethod(method.id),
              () => {
                dispatch({ scope: 'shipping', type: 'shippingMethodRemoved', methodId: method.id });
                overlays.closeDrawer();
                notify('Modalidade removida.');
              },
              notify,
              'Não foi possível remover a modalidade.',
            );
            return;
          }
          dispatch({ scope: 'shipping', type: 'shippingMethodRemoved', methodId: method.id });
          overlays.closeDrawer();
          notify('Modalidade removida.');
        },
      });
    },
  };
}
