import { orderPagePath } from './customerPaths';

describe('customer page addresses', () => {
  it('builds the same order address as the "pedido recebido" e-mail', () => {
    expect(orderPagePath('5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b', 'abc123')).toBe(
      '/pedido/5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b?key=abc123',
    );
  });

  it('leaves the key out for orders opened from "meus pedidos", where the session gives access', () => {
    expect(orderPagePath('5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b', null)).toBe(
      '/pedido/5b0e8a52-3f6c-4d1e-9a7b-2c4d6e8f0a1b',
    );
  });

  it('encodes keys that carry URL-reserved characters', () => {
    expect(orderPagePath('id', 'a+b/c=')).toBe('/pedido/id?key=a%2Bb%2Fc%3D');
  });
});
