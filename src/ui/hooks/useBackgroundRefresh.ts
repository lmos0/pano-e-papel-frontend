import { useEffect } from 'react';

/**
 * Runs `refresh` every `intervalMs` while the tab is visible, and right away when the tab becomes
 * visible again. A refresh still running is aborted when a newer one starts or the component unmounts.
 * `refresh` must handle its own failures: a background refresh has no one to report to.
 */
export function useBackgroundRefresh(
  refresh: ((signal: AbortSignal) => Promise<void>) | undefined,
  intervalMs: number,
): void {
  useEffect(() => {
    if (refresh === undefined) return;
    let pending: AbortController | null = null;

    function runIfVisible() {
      if (document.visibilityState !== 'visible' || refresh === undefined) return;
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      void refresh(controller.signal);
    }

    const intervalId = setInterval(runIfVisible, intervalMs);
    document.addEventListener('visibilitychange', runIfVisible);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', runIfVisible);
      pending?.abort();
    };
  }, [refresh, intervalMs]);
}
