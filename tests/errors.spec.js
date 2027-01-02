const { test, expect } = require('./fixtures');

const WRONG = ['/nothing-here', '/watch-store/old/folder/page.html?id=movado'];

// Firefox reports an error if the page is left while a font is still loading.
const waitForFonts = page => page.evaluate(() => document.fonts.ready.then(() => true));

test.describe('wrong addresses', () => {
  test.use({ wrongAddresses: WRONG });

  test('show the shop\'s own page, which leads back to the shop', async ({ page }) => {
    for (const address of WRONG) {
      const response = await page.goto(address);
      expect(response.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
      await expect(page.locator('header')).toHaveCSS('background-color', 'rgb(37, 99, 235)'); // The stylesheet loaded
      await expect.poll(() => page.locator('main img').evaluate(image => image.complete && image.naturalWidth)).toBe(192);
      await waitForFonts(page);
      await page.getByRole('link', { name: 'View all products' }).click();
      await expect(page.locator('.product-card')).toHaveCount(9);
      await waitForFonts(page);

      await page.goto(address);
      await waitForFonts(page);
      await page.getByRole('link', { name: 'Go to the home page' }).click();
      await expect(page.getByRole('heading', { name: 'Welcome to Our Store' })).toBeVisible();
      await waitForFonts(page);
    }
  });
});

test('every page has the tab icons', async ({ page, request }) => {
  for (const address of ['404', 'index', 'products', 'product-detail', 'about', 'contact', 'cart', 'checkout']) {
    await page.goto(`${address}.html`);
    const icons = await page.evaluate(() => [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map(link => link.href));
    expect(icons, address).toHaveLength(3);
    for (const icon of icons) {
      expect((await request.get(icon)).status(), icon).toBe(200);
    }
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  const MESSAGES = {
    'index.html': 'Please enable JavaScript to see our watches.',
    'products.html': 'Please enable JavaScript to see our watches.',
    'product-detail.html?id=movado': 'Please enable JavaScript in your browser settings to see this watch',
    'cart.html': 'Your cart needs JavaScript.',
    'checkout.html': 'The demo checkout needs JavaScript.',
    'contact.html': 'This demo form needs JavaScript',
  };

  test('each page explains itself and its links still work', async ({ page }) => {
    for (const address of ['404.html', 'about.html', ...Object.keys(MESSAGES)]) {
      await page.goto(address);
      await expect(page.locator('h1:visible'), address).toHaveCount(1);
      if (MESSAGES[address]) {
        await expect(page.locator('main'), address).toContainText(MESSAGES[address], { useInnerText: true }); // Only text that shows
      }
      await expect(page.locator('#menuToggle'), address).toBeHidden();
      for (const name of ['Home', 'Products', 'About', 'Contact']) {
        await expect(page.locator('header').getByRole('link', { name }), address).toBeVisible();
      }
      await expect(page.locator('footer').getByRole('link', { name: 'Privacy' }), address).toBeVisible();
    }
    await page.goto('index.html');
    await page.locator('header').getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/about\.html$/);
  });

  test('the contact form cannot put what was typed in the address', async ({ page }) => {
    await page.goto('contact.html');
    await page.getByLabel('Name').fill('Asha');
    await page.getByLabel('Email').fill('asha@example.com');
    await page.getByLabel('Message').fill('Hello');
    await expect(page.getByRole('button', { name: 'Send Message' })).toBeDisabled();
    await page.getByLabel('Email').press('Enter');
    await expect(page).toHaveURL(/contact\.html$/);
  });
});

test('the contact form stays safe if the scripts fail to load', async ({ page }) => {
  await page.route('**/JS/*.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.goto('contact.html');
  await page.getByLabel('Name').fill('Asha');
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('Message').fill('Hello');
  await page.getByLabel('Email').press('Enter');
  await expect(page).toHaveURL(/contact\.html$/);

  // Even a forced submission carries none of the typed details.
  await page.evaluate(() => document.getElementById('contactForm').submit());
  await expect(page).toHaveURL(/contact\.html\??$/);
});

test('the privacy note opens from the footer and matches what the shop stores', async ({ page }) => {
  await page.goto('products.html');
  await page.locator('.product-card button').first().click();
  expect(await page.evaluate(() => [Object.keys(localStorage), Object.keys(JSON.parse(localStorage.minuteMastersCart)[0]), sessionStorage.length, document.cookie])).toEqual([['minuteMastersCart'], ['id', 'quantity'], 0, '']);
  await page.locator('footer').getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/about\.html#privacy$/);
  await expect(page.getByRole('heading', { name: 'Privacy' })).toBeInViewport();
});

test('social icons are easy to tap', async ({ page }) => {
  await page.goto('contact.html');
  const sizes = await page.locator('#address-section a').evaluateAll(links => links.map(link => link.getBoundingClientRect()).map(({ width, height }) => Math.min(width, height)));
  expect(sizes).toHaveLength(4);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(24);
});
