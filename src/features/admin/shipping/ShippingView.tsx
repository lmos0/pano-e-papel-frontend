import type { AdminShippingConfig } from '../../../domain/shippingConfig';
import type { ShippingController } from '../controllers/shippingController';
import { CustomShippingMethodsSection } from './CustomShippingMethodsSection';
import { FallbackTableSection } from './FallbackTableSection';
import { MelhorEnvioSection } from './MelhorEnvioSection';
import { PickupSection } from './PickupSection';

interface ShippingViewProps {
  readonly shipping: AdminShippingConfig;
  readonly actions: ShippingController;
}

/** Shipping settings screen: Melhor Envio toggle, own delivery methods, studio pickup and fallback table. */
export function ShippingView({ shipping, actions }: ShippingViewProps) {
  const isFallbackInUse = !shipping.melhorEnvioEnabled || !shipping.melhorEnvioConfigured;

  return (
    <div className="config">
      <MelhorEnvioSection
        enabled={shipping.melhorEnvioEnabled}
        configured={shipping.melhorEnvioConfigured}
        onToggle={actions.toggleMelhorEnvio}
      />

      <CustomShippingMethodsSection
        methods={shipping.customMethods}
        onCreate={() => {
          actions.openMethodEditor(null);
        }}
        onEdit={(method) => {
          actions.openMethodEditor(method.id);
        }}
        onToggle={actions.toggleMethod}
        onRemove={actions.requestMethodRemoval}
      />

      <PickupSection
        key={JSON.stringify(shipping.pickup)}
        pickup={shipping.pickup}
        onSave={actions.savePickup}
      />

      <FallbackTableSection
        fallbackTable={shipping.fallbackTable}
        isFallbackInUse={isFallbackInUse}
        isSyncing={actions.isSyncingFallback}
        syncUnavailableReason={actions.syncUnavailableReason}
        onSave={actions.saveFallbackTable}
        onRequestSync={actions.requestFallbackSync}
      />
    </div>
  );
}
