export const UNCATEGORISED_LABEL = 'מנות נוספות';

// Groups products by category, following the order of `categories` (the
// categoriesPresent() list). Products with no category go in a trailing group.
// Groups with no products are dropped, so a search shows only matching ones.
export function groupByCategory(products, categories) {
  const byCategory = new Map();
  const rest = [];
  for (const product of products || []) {
    if (!product.Category) {
      rest.push(product);
      continue;
    }
    const id = product.Category.id;
    if (!byCategory.has(id)) byCategory.set(id, []);
    byCategory.get(id).push(product);
  }
  const groups = (categories || [])
    .filter((cat) => byCategory.has(cat.id))
    .map((cat) => ({
      id: cat.id,
      label: cat.label,
      products: byCategory.get(cat.id),
    }));
  if (rest.length > 0) {
    groups.push({ id: 'other', label: UNCATEGORISED_LABEL, products: rest });
  }
  return groups;
}
