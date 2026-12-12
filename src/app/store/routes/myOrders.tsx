import { useCallback } from 'react';
import { useNavigate, useSearchParams, type MetaFunction } from 'react-router';
import { MY_ORDERS_PATH } from '../../../features/customer/customerPaths';
import { MyOrdersPage } from '../../../features/customer/MyOrdersPage';
import '../../../styles/customer.css';
import { customerServices } from '../customerServices';

// Not pre-rendered: what it shows depends on the customer's session, so the CDN serves the SPA
// fallback for /meus-pedidos (public/_redirects) and the page is rendered in the browser.

export const meta: MetaFunction = () => [
  { title: 'Meus pedidos · Pano e Papel' },
  { name: 'robots', content: 'noindex' },
];

export default function MyOrdersRoute() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // The access token is single-use and grants a session: once read, it leaves the address bar and history.
  const removeTokenFromAddress = useCallback(() => {
    void navigate(MY_ORDERS_PATH, { replace: true });
  }, [navigate]);

  return (
    <MyOrdersPage
      services={customerServices}
      accessToken={searchParams.get('token')}
      onAccessTokenRead={removeTokenFromAddress}
    />
  );
}
