import { act, renderHook } from '@testing-library/react';
import { useBackgroundRefresh } from './useBackgroundRefresh';

const INTERVAL_MS = 60_000;

let visibility: DocumentVisibilityState = 'visible';

function switchTab(state: DocumentVisibilityState) {
  visibility = state;
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('background refresh', () => {
  it('refreshes once a minute while the tab is visible', () => {
    const refresh = vi.fn(() => Promise.resolve());
    renderHook(() => {
      useBackgroundRefresh(refresh, INTERVAL_MS);
    });

    vi.advanceTimersByTime(INTERVAL_MS - 1);
    expect(refresh).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(refresh).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(INTERVAL_MS);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('does not refresh while the tab is in the background', () => {
    const refresh = vi.fn(() => Promise.resolve());
    renderHook(() => {
      useBackgroundRefresh(refresh, INTERVAL_MS);
    });

    switchTab('hidden');
    vi.advanceTimersByTime(INTERVAL_MS * 3);

    expect(refresh).not.toHaveBeenCalled();
  });

  it('refreshes right away when the customer comes back to the tab', () => {
    const refresh = vi.fn(() => Promise.resolve());
    renderHook(() => {
      useBackgroundRefresh(refresh, INTERVAL_MS);
    });
    switchTab('hidden');

    switchTab('visible');

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('aborts a refresh still running when a newer one starts or the panel closes', () => {
    const signals: AbortSignal[] = [];
    const refresh = vi.fn((signal: AbortSignal) => {
      signals.push(signal);
      return new Promise<void>(() => undefined);
    });
    const { unmount } = renderHook(() => {
      useBackgroundRefresh(refresh, INTERVAL_MS);
    });

    vi.advanceTimersByTime(INTERVAL_MS);
    vi.advanceTimersByTime(INTERVAL_MS);
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);

    unmount();
    expect(signals[1]?.aborted).toBe(true);
  });

  it('does nothing without a refresh, as in the offline demo', () => {
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');
    renderHook(() => {
      useBackgroundRefresh(undefined, INTERVAL_MS);
    });

    expect(setIntervalSpy).not.toHaveBeenCalled();
  });
});
