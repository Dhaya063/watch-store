const { test, expect } = require('./fixtures');

const PAGES = {
  '404.html': 'Page Not Found | Minute Masters',
  'index.html': 'Minute Masters | Demonstration Watch Store',
  'products.html': 'All Watches | Minute Masters Demo Store',
  'product-detail.html?id=movado': 'Movado Bold Fusion Men’s Watch | Minute Masters Demo',
  'about.html': 'About Us | Minute Masters Demo Store',
  'contact.html': 'Contact | Minute Masters Demo Store',
  'cart.html': 'Your Cart | Minute Masters',
  'checkout.html?id=movado': 'Demo Checkout | Minute Masters',
};

// Lists icons that have no character set or whose font didn't load.
const findMissingIcons = () => document.fonts.ready.then(() => [...document.querySelectorAll('.fas, .fa-solid, .fab')].filter(function (icon) {
  const { content, fontFamily, fontWeight } = getComputedStyle(icon, '::before');
  return !/^"[\uf000-\uf8ff]"$/.test(content) || !document.fonts.check(`${fontWeight} 16px ${fontFamily}`, content[1]);
}).map(icon => icon.className));

const PRIVACY_LINK = 'footer a[href$="about.html#privacy"]';

for (const [address, title] of Object.entries(PAGES)) {
  test(`${address} loads with its images, working links and no sideways scrolling`, async ({ page, request }) => {
    await page.goto(address);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator(PRIVACY_LINK)).toBeVisible();

    await page.evaluate(() => [...document.images].forEach(image => image.loading = 'eager')); // Don't wait for scrolling
    await expect.poll(() => page.evaluate(() => [...document.images].filter(image => !image.complete || !image.naturalWidth).map(image => image.src))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

    const gap = await page.evaluate(() => document.querySelector('footer').getBoundingClientRect().top - document.querySelector('main').lastElementChild.getBoundingClientRect().bottom);
    expect(gap, 'the footer must sit below the content').toBeGreaterThanOrEqual(0);

    expect(await page.locator('.fas, .fa-solid, .fab').count()).toBeGreaterThan(1);
    expect(await page.evaluate(findMissingIcons)).toEqual([]);

    const links = await page.evaluate(() => [...new Set([...document.links].map(link => link.href.split('#')[0]))].filter(link => link.startsWith(location.origin)));
    for (const link of links) {
      expect((await request.get(link)).status(), link).toBe(200);
    }
  });
}

test('every watch page shows the right watch', async ({ page }) => {
  await page.goto('products.html');
  const watches = await page.evaluate(() => PRODUCTS.map(({ id, name, price }) => ({ id, name, price: formatPrice(price) })));
  expect(watches).toHaveLength(9);
  for (const watch of watches) {
    await page.goto(`product-detail.html?id=${watch.id}`);
    await expect(page.locator('#productName')).toHaveText(watch.name);
    await expect(page.locator('#productPrice')).toHaveText(watch.price);
    await expect(page.locator('#carousel img')).toHaveCount(4);
  }
});

test('gallery moves between photos', async ({ page }) => {
  await page.goto('product-detail.html?id=movado');
  await expect(page.getByLabel('Previous image')).toBeDisabled();
  await page.getByLabel('Next image').click();
  await expect(page.locator('#imageStatus')).toHaveText('Image 2 of 4');
  await expect(page.getByLabel('Previous image')).toHaveCSS('opacity', '1');
  await page.getByLabel('Show image 4 of 4').click();
  await expect(page.getByLabel('Next image')).toBeDisabled();
  await expect(page.getByLabel('Next image')).toHaveCSS('opacity', '0.5');
});

test('an unknown watch shows a message', async ({ page }) => {
  await page.goto('product-detail.html?id=nope');
  await expect(page.getByRole('heading', { name: 'Watch not found' })).toBeVisible();
  await expect(page.locator('#productContent')).toBeHidden();
});

test('contact form says that nothing was sent', async ({ page }) => {
  await page.goto('contact.html');
  const address = page.url();
  await page.getByLabel('Name').fill('Asha');
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('Message').fill('Hello');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.locator('#contactMessage')).toContainText('Your message was not sent');
  await expect(page.getByLabel('Message')).toHaveValue('');
  expect(page.url()).toBe(address);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
});

test('phone menu opens and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The menu button is only on small screens');
  await page.goto('index.html');
  const menu = page.locator('#mobileMenu');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await menu.getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveURL(/products\.html$/);
});
