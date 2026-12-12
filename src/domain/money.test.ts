import { formatMoney, parseReais, toCents } from './money';

describe('money', () => {
  it.each([
    ['89', 8900],
    ['89.9', 8990],
    ['12,50', 1250],
    [' 0.05 ', 5],
  ])('parses "%s" typed in a price field as %i cents', (input, expected) => {
    expect(parseReais(input)).toBe(expected);
  });

  it.each(['', 'abc', '-5', '1.234', '12.345'])('rejects "%s" as a price', (input) => {
    expect(parseReais(input)).toBeNull();
  });

  it('formats cents as Brazilian reais', () => {
    expect(formatMoney(toCents(8990))).toMatch(/^R\$\s89,90$/);
  });

  it('refuses fractional or negative cents', () => {
    expect(() => toCents(10.5)).toThrow();
    expect(() => toCents(-1)).toThrow();
  });
});
