import { act, renderHook } from '@testing-library/react';
import { CATALOG } from '../../infrastructure/seed/catalogSeed';
import { createSampleAdminData } from '../../infrastructure/storage/localAdminRepository';
import { createFakeAdminGateway, InMemoryAdminRepository } from '../../test/fakes';
import type { AdminData } from './adminData';
import type { AdminGateway } from './ports';
import { BACKGROUND_REFRESH_INTERVAL_MS, useAdminData } from './useAdminData';

const SAMPLE = createSampleAdminData(CATALOG);

function withFirstOrderStatus(data: AdminData, status: AdminData['orders'][number]['status']): AdminData {
  return { ...data, orders: data.orders.map((order, index) => (index === 0 ? { ...order, status } : order)) };
}

const AWAITING_PAYMENT = withFirstOrderStatus(SAMPLE, 'pendingPayment');
const PAID = withFirstOrderStatus(SAMPLE, 'paid');

/** Answers loadAll with each snapshot in turn; the last one repeats. */
function gatewayServing(...answers: readonly (() => Promise<AdminData>)[]): AdminGateway {
  let call = 0;
  return createFakeAdminGateway({
    loadAll: () => {
      const answer = answers[Math.min(call, answers.length - 1)];
      call += 1;
      return answer === undefined ? Promise.reject(new Error('No snapshot.')) : answer();
    },
  });
}

async function renderPanelData(gateway: AdminGateway) {
  const rendered = renderHook(() => useAdminData(new InMemoryAdminRepository(), () => undefined, gateway));
  await act(() => vi.advanceTimersByTimeAsync(0));
  return rendered;
}

async function waitOneMinute() {
  await act(() => vi.advanceTimersByTimeAsync(BACKGROUND_REFRESH_INTERVAL_MS));
}

function firstOrderStatus(data: AdminData) {
  return data.orders[0]?.status;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('panel data from the server', () => {
  it('shows an order paid on the server within a minute, without reloading the panel', async () => {
    const { result } = await renderPanelData(
      gatewayServing(
        () => Promise.resolve(AWAITING_PAYMENT),
        () => Promise.resolve(PAID),
      ),
    );
    expect(firstOrderStatus(result.current.data)).toBe('pendingPayment');

    await waitOneMinute();

    expect(firstOrderStatus(result.current.data)).toBe('paid');
    expect(result.current.loadState).toEqual({ status: 'ready' });
  });

  it('discards a refresh that started before a change saved in the panel', async () => {
    let answerStaleSnapshot: (data: AdminData) => void = () => undefined;
    const { result } = await renderPanelData(
      gatewayServing(
        () => Promise.resolve(AWAITING_PAYMENT),
        () =>
          new Promise<AdminData>((resolve) => {
            answerStaleSnapshot = resolve;
          }),
      ),
    );
    await waitOneMinute();

    act(() => {
      result.current.dispatch({ scope: 'demo', type: 'dataReset', data: PAID });
    });
    await act(async () => {
      answerStaleSnapshot(AWAITING_PAYMENT);
      await Promise.resolve();
    });

    expect(firstOrderStatus(result.current.data)).toBe('paid');
  });

  it('keeps what is on screen, without an error, when a background refresh fails', async () => {
    const { result } = await renderPanelData(
      gatewayServing(
        () => Promise.resolve(AWAITING_PAYMENT),
        () => Promise.reject(new Error('API down.')),
      ),
    );

    await waitOneMinute();

    expect(firstOrderStatus(result.current.data)).toBe('pendingPayment');
    expect(result.current.loadState).toEqual({ status: 'ready' });
  });
});
