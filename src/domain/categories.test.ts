import { createCategoryId, toCategoryId, type Category } from './catalog';
import { moveCategory, validateCategoryName } from './categories';

const CATEGORIES: readonly Category[] = [
  { id: toCategoryId('toppers'), name: 'Toppers' },
  { id: toCategoryId('mesa'), name: 'Mesa posta' },
];

describe('categories', () => {
  it('builds a readable id from the name', () => {
    expect(createCategoryId('lembrancinhas de festa', 'x1')).toBe('lembrancinhas-de-festa-x1');
  });

  it('refuses blank names and names already in use, ignoring case', () => {
    expect(validateCategoryName(CATEGORIES, '   ', null)).toEqual({ ok: false, error: 'empty' });
    expect(validateCategoryName(CATEGORIES, 'mesa POSTA', null)).toEqual({ ok: false, error: 'duplicate' });
  });

  it('lets a category keep its own name when renamed', () => {
    expect(validateCategoryName(CATEGORIES, ' Mesa posta ', toCategoryId('mesa'))).toEqual({
      ok: true,
      value: 'Mesa posta',
    });
  });

  it('moves a category in the menu order and ignores moves past the edges', () => {
    expect(moveCategory(CATEGORIES, toCategoryId('mesa'), -1).map((category) => category.id)).toEqual([
      'mesa',
      'toppers',
    ]);
    expect(moveCategory(CATEGORIES, toCategoryId('toppers'), -1)).toBe(CATEGORIES);
  });
});
