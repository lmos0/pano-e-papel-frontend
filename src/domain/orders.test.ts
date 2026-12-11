import { SAMPLE_ORDERS } from '../infrastructure/seed/adminSamples';
import { filterOrders, monthlySales, orderTotal, productionQueue, updateOrderStatus } from './orders';

describe('orders', () => {
  it('finds orders by customer name ignoring accents and case', () => {
    expect(filterOrders(SAMPLE_ORDERS, 'all', 'patricia').map((order) => order.id)).toEqual(['#1042']);
  });

  it('lists pieces to produce from the oldest open order first', () => {
    const queue = productionQueue(SAMPLE_ORDERS);

    expect(queue[0]?.order.id).toBe('#1044');
    expect(queue.every(({ order }) => order.status === 'new' || order.status === 'inProduction')).toBe(true);
  });

  it('adds shipping to the order total', () => {
    const order = SAMPLE_ORDERS.find((candidate) => candidate.id === '#1048');

    expect(order === undefined ? null : orderTotal(order)).toBe(8900 + 6500 + 1890);
  });

  it('sums the sales of the most recent month without cancelled orders', () => {
    const sales = monthlySales(SAMPLE_ORDERS, new Date('2026-12-10T12:00:00'));

    expect(sales.referenceDate.getMonth()).toBe(11);
    expect(sales.orderCount).toBe(8);
  });

  it('keeps the tracking code only for shipped or delivered orders', () => {
    const [order] = SAMPLE_ORDERS;
    if (order === undefined) throw new Error('Sample orders are empty.');

    expect(updateOrderStatus(order, 'shipped', 'QB1BR').trackingCode).toBe('QB1BR');
    expect(updateOrderStatus(order, 'inProduction', 'QB1BR').trackingCode).toBeNull();
  });
});
