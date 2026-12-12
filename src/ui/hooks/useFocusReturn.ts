import { useCallback, useMemo, useRef } from 'react';

export interface FocusReturn {
  /** Remembers the focused element, typically the button that opened a panel. */
  readonly remember: () => void;
  readonly restore: () => void;
}

export function useFocusReturn(): FocusReturn {
  const elementRef = useRef<HTMLElement | null>(null);

  const remember = useCallback(() => {
    const active = document.activeElement;
    elementRef.current = active instanceof HTMLElement ? active : null;
  }, []);

  const restore = useCallback(() => {
    const element = elementRef.current;
    elementRef.current = null;
    if (element?.isConnected === true) element.focus({ preventScroll: true });
  }, []);

  return useMemo(() => ({ remember, restore }), [remember, restore]);
}
