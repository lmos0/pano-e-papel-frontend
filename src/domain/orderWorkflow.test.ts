import { SAMPLE_ORDERS } from '../infrastructure/seed/adminSamples';
import type { Order } from './orders';
import {
  attachShipment,
  completeRefund,
  decideRequest,
  markDelivered,
  markShipped,
  startProduction,
} from './orderWorkflow';

const NOW = '2026-12-11T10:00:00.000Z';

function sampleOrder(orderId: string): Order {
  const order = SAMPLE_ORDERS.find((candidate) => candidate.id === orderId);
  if (order === undefined) throw new Error(`Sample order ${orderId} is missing.`);
  return order;
}

describe('order workflow', () => {
  it('starts production of a paid order and records it in the history', () => {
    const result = startProduction(sampleOrder('#1048'), NOW);

    expect(result.ok && result.value.status).toBe('inProduction');
    expect(result.ok && result.value.history.at(-1)).toEqual({
      status: 'inProduction',
      at: NOW,
      source: 'admin',
    });
  });

  it('refuses to start production of an order that is not paid', () => {
    expect(startProduction(sampleOrder('#1049'), NOW)).toEqual({ ok: false, error: 'invalid_status' });
  });

  it('creates the shipment once and ships only with a tracking code', () => {
    const order = sampleOrder('#1046');
    const withShipment = attachShipment(order, 'ME-NOVO');
    if (!withShipment.ok) throw new Error('The shipment should be created.');

    expect(attachShipment(withShipment.value, 'ME-OUTRO')).toEqual({ ok: false, error: 'shipment_exists' });
    expect(markShipped(withShipment.value, '   ', NOW)).toEqual({ ok: false, error: 'missing_tracking' });
    const shipped = markShipped(withShipment.value, ' QB111222333BR ', NOW);
    expect(shipped.ok && [shipped.value.status, shipped.value.trackingCode]).toEqual([
      'shipped',
      'QB111222333BR',
    ]);
  });

  it('marks a shipped order as delivered', () => {
    const result = markDelivered(sampleOrder('#1043'), NOW);

    expect(result.ok && result.value.status).toBe('delivered');
  });

  it('cancels a paid order on approval, returns every item to stock and leaves the refund pending', () => {
    const order = sampleOrder('#1047');

    const result = decideRequest(
      order,
      { isApproved: true, ownerNote: ' Tudo certo! ', shouldRestock: false },
      NOW,
    );

    expect(result.ok && result.value.order).toMatchObject({ status: 'cancelled', refundStatus: 'pending' });
    expect(result.ok && result.value.order.requests[0]).toMatchObject({
      status: 'approved',
      ownerNote: 'Tudo certo!',
      decidedAt: NOW,
    });
    expect(result.ok && result.value.restockedItems).toEqual(order.items);
  });

  it('keeps a returned piece out of stock unless the studio says it can be sold again', () => {
    const order = sampleOrder('#1040');
    const decision = { isApproved: true, ownerNote: '', shouldRestock: false };

    const withoutRestock = decideRequest(order, decision, NOW);
    const withRestock = decideRequest(order, { ...decision, shouldRestock: true }, NOW);

    expect(withoutRestock.ok && withoutRestock.value.order.status).toBe('returned');
    expect(withoutRestock.ok && withoutRestock.value.restockedItems).toEqual([]);
    expect(withRestock.ok && withRestock.value.restockedItems).toEqual(order.items);
  });

  it('keeps the order as it was when the request is refused', () => {
    const order = sampleOrder('#1047');

    const result = decideRequest(
      order,
      { isApproved: false, ownerNote: 'Já está pronto.', shouldRestock: false },
      NOW,
    );

    expect(result.ok && result.value.order).toMatchObject({ status: 'paid', refundStatus: 'none' });
    expect(result.ok && result.value.order.requests[0]?.status).toBe('rejected');
    expect(result.ok && result.value.restockedItems).toEqual([]);
  });

  it('refuses to approve a cancellation once production has started', () => {
    const order: Order = { ...sampleOrder('#1047'), status: 'inProduction' };

    expect(decideRequest(order, { isApproved: true, ownerNote: '', shouldRestock: false }, NOW)).toEqual({
      ok: false,
      error: 'invalid_status',
    });
  });

  it('refuses a decision when no request is open', () => {
    expect(
      decideRequest(sampleOrder('#1048'), { isApproved: true, ownerNote: '', shouldRestock: false }, NOW),
    ).toEqual({ ok: false, error: 'no_open_request' });
  });

  it('marks a pending refund as done, and only a pending one', () => {
    const result = completeRefund(sampleOrder('#1037'));

    expect(result.ok && result.value.refundStatus).toBe('done');
    expect(completeRefund(sampleOrder('#1048'))).toEqual({ ok: false, error: 'no_pending_refund' });
  });
});
