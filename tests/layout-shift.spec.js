const { test, expect, fillCart } = require('./fixtures');

// Only Chromium can measure layout shift. Scores above 0.1 are poor for visitors, so this keeps well below it.
const LIMIT = 0.02;
const WATCHES = ['movado', 'g-shock', 'coach', 'cerruti', 'balmain', 'milus', 'michael-kors', 'u-boat', 'tommy-hilfiger', 'nope'];
const ADDRESSES = [
  '404.html', 'index.html', 'about.html', 'contact.html', 'cart.html', 'checkout.html', 'checkout.html?id=movado',
  'products.html', 'products.html?category=unisex', 'products.html?price=over-50000&sort=price-high',
  'products.html?search=casio', 'products.html?search=ceruti', 'products.html?search=rolex',
  ...WATCHES.map(id => `product-detail.html?id=${id}`),
];

async function expectNoJump(page, address) {
  await page.goto(address);
  await expect(page.locator('body')).not.toHaveAttribute('data-loading');
  await page.waitForTimeout(150); // Let late pictures and fonts settle
  expect(await page.evaluate(() => window.layoutShift), address).toBeLessThan(LIMIT);
}

test.beforeEach(async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium measures layout shift');
  // Scripts arrive late, so the page is first drawn without the content they add.
  await page.route('**/JS/*.js*', async route => {
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.addInitScript(() => {
    window.layoutShift = 0;
    new PerformanceObserver(list => list.getEntries().forEach(entry => window.layoutShift += entry.value)).observe({ type: 'layout-shift', buffered: true });
  });
});

test('pages, watches and searches do not jump while loading', async ({ page }) => {
  test.setTimeout(60000);
  for (const address of ADDRESSES) {
    await expectNoJump(page, address);
  }
});

test('cart and checkout do not jump with several watches', async ({ page }) => {
  await fillCart(page, { movado: 1, coach: 2, milus: 1, 'u-boat': 1 });
  await expectNoJump(page, 'cart.html');
  await expectNoJump(page, 'checkout.html');
});
