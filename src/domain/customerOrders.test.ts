import { sampleCustomerOrder } from '../test/customerFakes';
import {
  isAwaitingShipment,
  isOrderPublicId,
  latestRequest,
  progressStepIndex,
  requestableKind,
  validateRequestReason,
  type CustomerOrderRequest,
} from './customerOrders';

function request(overrides: Partial<CustomerOrderRequest>): CustomerOrderRequest {
  return {
    kind: 'cancel',
    status: 'requested',
    ownerNote: null,
    createdAt: '2026-12-09T10:00:00.000Z',
    ...overrides,
  };
}

describe('customer orders', () => {
  it('accepts only UUIDs as public order ids', () => {
    expect(isOrderPublicId('5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b')).toBe(true);
    expect(isOrderPublicId('1042')).toBe(false);
    expect(isOrderPublicId('../admin')).toBe(false);
  });

  it('places the four happy-path states on the timeline and leaves the others out', () => {
    expect(progressStepIndex('paid')).toBe(0);
    expect(progressStepIndex('inProduction')).toBe(1);
    expect(progressStepIndex('shipped')).toBe(2);
    expect(progressStepIndex('delivered')).toBe(3);
    expect(progressStepIndex('pendingPayment')).toBeNull();
    expect(progressStepIndex('expired')).toBeNull();
    expect(progressStepIndex('cancelled')).toBeNull();
    expect(progressStepIndex('returned')).toBeNull();
  });

  it('shows the ship date only while the piece is still in the studio', () => {
    expect(isAwaitingShipment('paid')).toBe(true);
    expect(isAwaitingShipment('inProduction')).toBe(true);
    expect(isAwaitingShipment('shipped')).toBe(false);
    expect(isAwaitingShipment('pendingPayment')).toBe(false);
  });

  it('allows cancelling a paid order and returning a delivered one', () => {
    expect(requestableKind(sampleCustomerOrder({ status: 'paid' }))).toBe('cancel');
    expect(requestableKind(sampleCustomerOrder({ status: 'delivered' }))).toBe('return');
  });

  it('allows no request once production started, before payment, or after the order closed', () => {
    for (const status of [
      'pendingPayment',
      'inProduction',
      'shipped',
      'expired',
      'cancelled',
      'returned',
    ] as const) {
      expect(requestableKind(sampleCustomerOrder({ status }))).toBeNull();
    }
  });

  it('allows no new request while one is still being analysed', () => {
    const order = sampleCustomerOrder({ status: 'paid', requests: [request({ status: 'requested' })] });

    expect(requestableKind(order)).toBeNull();
  });

  it('allows asking again after the studio declined the previous request', () => {
    const order = sampleCustomerOrder({ status: 'paid', requests: [request({ status: 'rejected' })] });

    expect(requestableKind(order)).toBe('cancel');
  });

  it('reports the most recent request', () => {
    const older = request({ status: 'rejected', createdAt: '2026-12-09T10:00:00.000Z' });
    const newer = request({ status: 'requested', createdAt: '2026-12-10T10:00:00.000Z' });

    expect(latestRequest(sampleCustomerOrder({ requests: [newer, older] }))).toBe(newer);
    expect(latestRequest(sampleCustomerOrder({ requests: [] }))).toBeNull();
  });

  it('asks for a reason between 5 and 1,000 characters, ignoring surrounding spaces', () => {
    expect(validateRequestReason('   oi   ')).toBe('too_short');
    expect(validateRequestReason('Mudei a data da festa')).toBeNull();
    expect(validateRequestReason('a'.repeat(1_001))).toBe('too_long');
  });
});
