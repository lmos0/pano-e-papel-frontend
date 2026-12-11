import { SAMPLE_ORDERS } from '../infrastructure/seed/adminSamples';
import { countOpenOrders, DEFAULT_STORE_SETTINGS, storeAvailability } from './storeSettings';

describe('store settings', () => {
  it('counts orders awaiting payment, paid or in production as open', () => {
    // #1049 awaiting payment, #1048 and #1047 paid, #1046, #1045 and #1044 in production.
    expect(countOpenOrders(SAMPLE_ORDERS)).toBe(6);
  });

  it('is open with no limit and not paused', () => {
    expect(storeAvailability(DEFAULT_STORE_SETTINGS, 99)).toBe('open');
  });

  it('is full once the open orders reach the limit', () => {
    const settings = { ...DEFAULT_STORE_SETTINGS, openOrdersLimit: 6 };

    expect(storeAvailability(settings, 5)).toBe('open');
    expect(storeAvailability(settings, 6)).toBe('full');
  });

  it('is paused whatever the limit says', () => {
    expect(storeAvailability({ ...DEFAULT_STORE_SETTINGS, isPaused: true }, 0)).toBe('paused');
  });
});
