import type { StoreSettings } from '../../../domain/storeSettings';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

export interface SettingsController {
  readonly save: (settings: StoreSettings) => void;
}

function savedNotice(previous: StoreSettings, settings: StoreSettings): string {
  if (settings.isPaused && !previous.isPaused) return 'Loja pausada. Os clientes veem o seu aviso.';
  if (!settings.isPaused && previous.isPaused) return 'Loja reaberta para novos pedidos.';
  return 'Configurações salvas.';
}

export function createSettingsController({
  data,
  dispatch,
  services,
  notify,
}: ControllerDependencies): SettingsController {
  const { gateway } = services;

  return {
    save: (settings) => {
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.saveSettings(settings),
          (saved) => {
            dispatch({ scope: 'settings', type: 'settingsSaved', settings: saved });
            notify(savedNotice(data.settings, saved));
          },
          notify,
          'Não foi possível salvar as configurações.',
        );
        return;
      }
      dispatch({ scope: 'settings', type: 'settingsSaved', settings });
      notify(savedNotice(data.settings, settings));
    },
  };
}
