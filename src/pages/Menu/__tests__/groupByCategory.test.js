import { groupByCategory, UNCATEGORISED_LABEL } from '../groupByCategory';

const cats = [
  { id: 2, label: 'סלטים' },
  { id: 1, label: 'עיקריות' },
];
const p = (id, catId) => ({
  id,
  Category: catId ? { id: catId, displayName: 'x' } : null,
});

describe('groupByCategory', () => {
  it('follows the categories list order, not product order', () => {
    const groups = groupByCategory([p(1, 1), p(2, 2), p(3, 1)], cats);
    expect(groups.map((g) => g.id)).toEqual([2, 1]);
    expect(groups[1].products.map((x) => x.id)).toEqual([1, 3]);
    expect(groups[0].label).toBe('סלטים');
  });

  it('puts uncategorised products in a trailing group', () => {
    const groups = groupByCategory([p(1, null), p(2, 2)], cats);
    expect(groups.map((g) => g.label)).toEqual(['סלטים', UNCATEGORISED_LABEL]);
    expect(UNCATEGORISED_LABEL).toBe('מנות נוספות');
    expect(groups[1].products).toHaveLength(1);
  });

  it('returns [] for empty input', () => {
    expect(groupByCategory([], cats)).toEqual([]);
    expect(groupByCategory(undefined, cats)).toEqual([]);
  });

  it('keeps only groups that have matching products (search subset)', () => {
    const groups = groupByCategory([p(3, 1)], cats);
    expect(groups.map((g) => g.id)).toEqual([1]);
  });
});
