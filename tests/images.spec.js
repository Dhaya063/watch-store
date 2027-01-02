const fs = require('fs');
const path = require('path');
const { test, expect } = require('./fixtures');

const waitForImages = page => expect.poll(() => page.evaluate(() => [...document.images].every(image => image.complete && image.naturalWidth > 0))).toBe(true);

test('every photo has all its copies, and its original is kept', async ({ page }) => {
  await page.goto('products.html');
  const files = await page.evaluate(() => PRODUCTS.flatMap(product => product.images).flatMap(photo => [photo.src, ...getPhotoCopies(photo).map(copy => copy.src)]));
  expect(files.length).toBeGreaterThan(36 * 3);
  const missing = files.filter(file => !fs.existsSync(path.join(__dirname, '..', file)));
  expect(missing).toEqual([]);
});

test('products page downloads less than 400 KB of images, even when scrolled to the end', async ({ page }) => {
  const sizes = {};
  page.on('response', async response => {
    if (response.request().resourceType() === 'image' && !response.url().includes('/assets/icons/')) { // Some browsers report the tab icon too
      sizes[response.url()] = (await response.body()).length;
    }
  });
  await page.goto('products.html');
  for (const card of await page.locator('.product-card').all()) {
    await card.scrollIntoViewIfNeeded();
  }
  await waitForImages(page);
  await expect.poll(() => Object.keys(sizes).length).toBe(10); // The banner and nine watches
  expect(Object.values(sizes).reduce((sum, size) => sum + size, 0)).toBeLessThan(400 * 1024);
});

test('all images have dimensions, and only the main one has priority', async ({ page }) => {
  for (const address of ['index.html', 'products.html', 'product-detail.html?id=milus']) {
    await page.goto(address);
    const images = await page.evaluate(() => [...document.images].map(image => ({
      hasSize: image.hasAttribute('width') && image.hasAttribute('height'),
      isFirst: image.getAttribute('fetchpriority') === 'high',
    })));
    expect(images.every(image => image.hasSize), address).toBe(true);
    expect(images.map(image => image.isFirst).lastIndexOf(true), address).toBe(0);
  }
});

test('all gallery photos are ready once a watch page has loaded', async ({ page }) => {
  await page.goto('product-detail.html?id=balmain');
  await expect.poll(() => page.locator('#carousel img').evaluateAll(slides => slides.every(slide => slide.complete && slide.naturalWidth > 0))).toBe(true);
});
