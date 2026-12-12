import type { Dispatch } from 'react';
import { userErrorMessage } from '../../../shared/errors';
import type { AdminAction } from '../adminActions';
import type { AdminData } from '../adminData';
import type { ConfirmRequest } from '../common/ConfirmDialog';
import type { AdminServices } from '../ports';
import type { Overlays } from '../useOverlays';

/** What every use case of the panel may touch. */
export interface ControllerDependencies {
  readonly data: AdminData;
  readonly dispatch: Dispatch<AdminAction>;
  readonly overlays: Overlays;
  readonly services: AdminServices;
  readonly notify: (message: string) => void;
  readonly confirm: (request: ConfirmRequest) => void;
  /** Remounts a form each time it opens, so it never shows the previous draft. */
  readonly nextOpenCount: () => number;
}

export function runGatewayAction<T>(
  operation: Promise<T>,
  onSuccess: (value: T) => void,
  notify: (message: string) => void,
  errorFallback: string,
): void {
  void operation.then(onSuccess, (error: unknown) => {
    notify(userErrorMessage(error, errorFallback));
  });
}
