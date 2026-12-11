import { toProductId } from './catalog';
import { toCents } from './money';
import { previewPriceAdjustment, type PricedProduct } from './priceAdjustment';

const PRODUCTS: readonly PricedProduct[] = [
  { id: toProductId('topper-nome'), name: 'Topper', categoryId: 'toppers', priceCents: toCents(8900) },
  { id: toProductId('flor'), name: 'Flores', categoryId: 'decoracao', priceCents: toCents(7500) },
];

describe('price adjustment', () => {
  it('raises every price and rounds to ,90', () => {
    const changes = previewPriceAdjustment(PRODUCTS, {
      scope: 'all',
      direction: 'increase',
      percent: 10,
      shouldRoundToNinety: true,
    });

    expect(changes.map((change) => change.newCents)).toEqual([9790, 8290]);
  });

  it('only touches the chosen category', () => {
    const changes = previewPriceAdjustment(PRODUCTS, {
      scope: 'decoracao',
      direction: 'decrease',
      percent: 20,
      shouldRoundToNinety: false,
    });

    expect(changes).toEqual([{ productId: 'flor', name: 'Flores', currentCents: 7500, newCents: 6000 }]);
  });

  it('caps the discount at 90% and never goes below R$ 0,90 when rounding', () => {
    const changes = previewPriceAdjustment(PRODUCTS, {
      scope: 'all',
      direction: 'decrease',
      percent: 150,
      shouldRoundToNinety: true,
    });

    expect(changes.map((change) => change.newCents)).toEqual([890, 790]);
  });

  it('treats an empty percentage as no change', () => {
    const changes = previewPriceAdjustment(PRODUCTS, {
      scope: 'all',
      direction: 'increase',
      percent: Number.NaN,
      shouldRoundToNinety: false,
    });

    expect(changes.map((change) => change.newCents)).toEqual([8900, 7500]);
  });
});
