import type { AdminProduct } from '../../../domain/adminProduct';
import type { AdminData } from '../adminData';
import type { AdminServices } from '../ports';
import type { AdminController } from '../useAdminController';
import type { Overlays } from '../useOverlays';

/** What the view, drawer and modal of the panel read from: built once per render by AdminPanel. */
export interface PanelContext {
  readonly data: AdminData;
  readonly now: Date;
  readonly services: AdminServices;
  readonly controller: AdminController;
  readonly overlays: Overlays;
  readonly notify: (message: string) => void;
  readonly findProduct: (productId: string) => AdminProduct | undefined;
}
