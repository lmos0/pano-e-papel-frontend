import { decode, integerBetween, listOf, nullable, objectOf, oneOf, textUpTo } from './decoders';

const lineDecoder = objectOf((field) => ({
  size: field('size', oneOf(['small', 'large'])),
  quantity: field('quantity', integerBetween(1, 5)),
  note: field('note', nullable(textUpTo(10))),
}));

describe('decoders', () => {
  it('keeps only the known fields of a valid object', () => {
    const result = decode(lineDecoder, { size: 'small', quantity: 2, note: null, extra: '<b>' });

    expect(result).toEqual({ ok: true, value: { size: 'small', quantity: 2, note: null } });
  });

  it('names the first invalid value it finds', () => {
    const lines = [
      { size: 'small', quantity: 1, note: 'ok' },
      { size: 'small', quantity: 1.5, note: 'ok' },
    ];

    expect(decode(listOf(lineDecoder), lines)).toEqual({ ok: false, error: '$[1].quantity' });
  });

  it('rejects values outside the allowed set, missing fields and wrong types', () => {
    expect(decode(lineDecoder, { size: 'huge', quantity: 1, note: null }).ok).toBe(false);
    expect(decode(lineDecoder, { size: 'small', note: null }).ok).toBe(false);
    expect(decode(lineDecoder, 'small').ok).toBe(false);
    expect(decode(lineDecoder, [{ size: 'small', quantity: 1, note: null }]).ok).toBe(false);
  });
});
