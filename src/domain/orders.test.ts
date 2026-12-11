import { SAMPLE_ORDERS } from '../infrastructure/seed/adminSamples';
import {
  countOpenRequests,
  filterOrders,
  monthlySales,
  orderSubtotal,
  orderTotal,
  piecesInProduction,
  productionQueue,
} from './orders';

describe('orders', () => {
  it('finds orders by customer name ignoring accents and case', () => {
    expect(filterOrders(SAMPLE_ORDERS, 'all', 'patricia').map((order) => order.id)).toEqual(['#1042']);
  });

  it('lists pieces to produce from the oldest paid or in-production order first', () => {
    const queue = productionQueue(SAMPLE_ORDERS);

    expect(queue[0]?.order.id).toBe('#1044');
    expect(queue.every(({ order }) => order.status === 'paid' || order.status === 'inProduction')).toBe(true);
  });

  it('adds shipping to the order total', () => {
    const order = SAMPLE_ORDERS.find((candidate) => candidate.id === '#1048');

    expect(order === undefined ? null : orderTotal(order)).toBe(8900 + 6500 + 1890);
  });

  it('counts the pieces of the orders in production only', () => {
    // #1046: 1 + 2, #1045: 2 + 1, #1044: 1 + 1.
    expect(piecesInProduction(SAMPLE_ORDERS)).toBe(8);
  });

  it('sums the sales of the month without shipping, leaving out unpaid, expired and undone orders', () => {
    const sales = monthlySales(SAMPLE_ORDERS, new Date('2026-12-10T12:00:00'));
    const decemberSales = SAMPLE_ORDERS.filter(
      (order) =>
        order.date.startsWith('2026-12') &&
        ['paid', 'inProduction', 'shipped', 'delivered'].includes(order.status),
    );

    expect(sales.referenceDate.getMonth()).toBe(11);
    expect(sales.orderCount).toBe(8);
    expect(sales.subtotalCents).toBe(decemberSales.reduce((total, order) => total + orderSubtotal(order), 0));
  });

  it('counts the orders with a cancellation or return waiting for a decision', () => {
    expect(countOpenRequests(SAMPLE_ORDERS)).toBe(2);
  });
});
