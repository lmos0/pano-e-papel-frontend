import type { OrderController } from '../controllers/orderController';

/** The order transitions the drawer offers; a narrow slice of the order controller. */
export type OrderActions = Pick<
  OrderController,
  'startProduction' | 'createShipment' | 'markShipped' | 'markDelivered' | 'decideRequest' | 'completeRefund'
>;
