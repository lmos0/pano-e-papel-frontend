import { useEffect, useState } from 'react';
import type { Clock } from '../../shared/clock';

const DEFAULT_REFRESH_MS = 60_000;

/** Current time from the injected clock, refreshed every minute so "hoje, 14:32" stays right. */
export function useCurrentTime(clock: Clock, refreshMs = DEFAULT_REFRESH_MS): Date {
  const [now, setNow] = useState(() => clock.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(clock.now());
    }, refreshMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [clock, refreshMs]);

  return now;
}
