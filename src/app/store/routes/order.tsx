import { useParams, useSearchParams, type MetaFunction } from 'react-router';
import { OrderPage } from '../../../features/customer/OrderPage';
import '../../../styles/customer.css';
import { customerServices } from '../customerServices';

// Not pre-rendered: each order is private, so the CDN serves the SPA fallback for /pedido/*
// (public/_redirects) and the page is rendered in the browser.

export const meta: MetaFunction = () => [
  { title: 'Seu pedido · Pano e Papel' },
  { name: 'robots', content: 'noindex' },
];

export default function OrderRoute() {
  const { publicId = '' } = useParams();
  const [searchParams] = useSearchParams();
  return <OrderPage services={customerServices} publicId={publicId} orderKey={searchParams.get('key')} />;
}
