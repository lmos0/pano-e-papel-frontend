// The addresses the transactional e-mails link to; the backend builds the same ones.

export const MY_ORDERS_PATH = '/meus-pedidos';
export const STORE_HOME_PATH = '/';

/** "/pedido/{publicId}?key={accessKey}"; without a key, the customer's session decides access. */
export function orderPagePath(publicId: string, accessKey: string | null): string {
  const path = `/pedido/${encodeURIComponent(publicId)}`;
  if (accessKey === null) return path;
  return `${path}?${new URLSearchParams({ key: accessKey }).toString()}`;
}
