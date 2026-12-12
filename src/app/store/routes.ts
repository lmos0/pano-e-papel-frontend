import { index, route, type RouteConfig } from '@react-router/dev/routes';

// The paths below are the ones the transactional e-mails link to (see features/customer/customerPaths.ts).
export default [
  index('routes/home.tsx'),
  route('pedido/:publicId', 'routes/order.tsx'),
  route('meus-pedidos', 'routes/myOrders.tsx'),
] satisfies RouteConfig;
