export const UNCATEGORISED_LABEL = 'מנות נוספות';

// Groups products by category, following the order of `categories` (the
// categoriesPresent() list). Products with no category go in a trailing group.
// Groups with no products are dropped, so a search shows only matching ones.
export function groupByCategory(products, categories) {
  const list = products || [];
  const groups = (categories || [])
    .map((cat) => ({
      id: cat.id,
      label: cat.label,
      products: list.filter((p) => p.Category && p.Category.id === cat.id),
    }))
    .filter((g) => g.products.length > 0);
  const rest = list.filter((p) => !p.Category);
  if (rest.length > 0) {
    groups.push({ id: 'other', label: UNCATEGORISED_LABEL, products: rest });
  }
  return groups;
}
