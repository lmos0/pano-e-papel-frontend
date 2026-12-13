import { useEffect, useState } from 'react';
import type { AdminAccountGateway } from '../ports';

/** The password can only be changed in the panel when the backend runs with ADMIN_AUTH_MODE=password. */
export function useCanChangePassword(account: AdminAccountGateway | undefined): boolean {
  const [canChangePassword, setCanChangePassword] = useState(false);

  useEffect(() => {
    if (account === undefined) return;
    const controller = new AbortController();

    account
      .fetchAuthMode(controller.signal)
      .then((mode) => {
        if (!controller.signal.aborted) setCanChangePassword(mode === 'password');
      })
      .catch(() => {
        // The option just stays hidden: the rest of the panel works without it.
      });

    return () => {
      controller.abort();
    };
  }, [account]);

  return canChangePassword;
}
