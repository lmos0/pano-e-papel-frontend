import { useCallback, useEffect, useState } from 'react';

interface TimedMessageState<T> {
  readonly message: T;
  readonly showCount: number;
  readonly isVisible: boolean;
}

export interface TimedMessage<T> {
  /** The last message stays after it hides, so the fade-out animation still has content. */
  readonly message: T | null;
  readonly isVisible: boolean;
  readonly show: (message: T) => void;
  readonly hide: () => void;
}

/** Drives toasts: each new message restarts the countdown. */
export function useTimedMessage<T>(durationMs: number): TimedMessage<T> {
  const [state, setState] = useState<TimedMessageState<T> | null>(null);

  const show = useCallback((message: T) => {
    setState((previous) => ({ message, showCount: (previous?.showCount ?? 0) + 1, isVisible: true }));
  }, []);

  const hide = useCallback(() => {
    setState((previous) => (previous === null ? null : { ...previous, isVisible: false }));
  }, []);

  const showCount = state?.showCount ?? 0;
  const isVisible = state?.isVisible ?? false;

  useEffect(() => {
    if (!isVisible) return undefined;
    const timer = window.setTimeout(hide, durationMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [showCount, isVisible, durationMs, hide]);

  return { message: state?.message ?? null, isVisible, show, hide };
}
