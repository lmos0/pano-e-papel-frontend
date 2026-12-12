import { addToCart, cartItemCount, cartSubtotal, changeLineQuantity, MAX_LINE_QUANTITY } from './cart';
import { toProductId } from './catalog';
import { toCents } from './money';

const topper = toProductId('topper-nome');
const flowers = toProductId('flor');

describe('cart', () => {
  it('merges the same product with the same personalization into one line', () => {
    const cart = addToCart(addToCart([], topper, 1, 'Malu'), topper, 2, ' Malu ');

    expect(cart).toHaveLength(1);
    expect(cart[0]?.quantity).toBe(3);
  });

  it('keeps different personalizations of the same product as separate lines', () => {
    const cart = addToCart(addToCart([], topper, 1, 'Malu'), topper, 1, 'Otto');

    expect(cart).toHaveLength(2);
  });

  it('never lets a line go beyond the maximum quantity', () => {
    const cart = addToCart(addToCart([], flowers, MAX_LINE_QUANTITY, ''), flowers, 5, '');

    expect(cart[0]?.quantity).toBe(MAX_LINE_QUANTITY);
  });

  it('removes the line when its quantity drops below one', () => {
    const cart = addToCart([], flowers, 1, '');
    const key = cart[0]?.key ?? '';

    expect(changeLineQuantity(cart, key, -1)).toEqual([]);
  });

  it('adds up item count and subtotal in cents', () => {
    const cart = addToCart(addToCart([], topper, 2, 'Malu'), flowers, 1, '');
    const prices = new Map([
      [topper, toCents(8900)],
      [flowers, toCents(7500)],
    ]);

    expect(cartItemCount(cart)).toBe(3);
    expect(cartSubtotal(cart, (productId) => prices.get(productId) ?? toCents(0))).toBe(25_300);
  });
});
