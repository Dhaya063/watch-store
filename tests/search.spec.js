const { test, expect } = require('./fixtures');

const names = page => page.locator('#productGrid h2');

test.beforeEach(async ({ page }) => {
  await page.goto('products.html');
  await expect(names(page)).toHaveCount(9);
});

test('search finds a brand, a collection and a typing mistake', async ({ page }) => {
  const search = page.getByLabel('Search watches');
  await search.fill('casio');
  await expect(names(page)).toHaveText(['G-Shock']);
  await search.fill('snow star');
  await expect(names(page)).toHaveText(['Milus']);
  await search.fill('micheal kors');
  await expect(names(page)).toHaveText(['Michael Kors']);
  await expect(page.locator('#resultCount')).toContainText('No exact match');
});

test('no matches shows a message, and Clear filters brings the watches back', async ({ page }) => {
  await page.getByLabel('Search watches').fill('rolex');
  await expect(names(page)).toHaveCount(0);
  await expect(page.getByText('No watches match')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(names(page)).toHaveCount(9);
});

test('filters and sorting combine and survive a reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Women', exact: true }).click();
  await page.getByLabel('Price').selectOption('25000-50000');
  await page.getByLabel('Sort by').selectOption('price-high');
  await expect(names(page)).toHaveText(['Balmain', 'Michael Kors']);
  await page.reload();
  await expect(names(page)).toHaveText(['Balmain', 'Michael Kors']);
  await expect(page.getByRole('button', { name: 'Women', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('a watch opens from the list, and Back keeps the filters', async ({ page }) => {
  await page.goto('products.html?category=men&sort=price-low');
  await page.locator('#productGrid').getByRole('link', { name: 'View Details' }).first().click();
  await expect(page.locator('#productName')).toHaveText('G-Shock');
  await page.locator('#backLink').click();
  await expect(page).toHaveURL(/products\.html\?category=men&sort=price-low$/);
});
