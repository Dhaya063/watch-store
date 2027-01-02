const fs = require('fs');
const path = require('path');
const { test, expect } = require('./fixtures');

const ROOT = path.join(__dirname, '..');
const PAGES = fs.readdirSync(ROOT).filter(name => name.endsWith('.html'));
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('every page has the same security rules and nothing written inside it that they would block', async ({ page }) => {
  expect(PAGES).toHaveLength(8);
  await page.goto('about.html');
  for (const name of PAGES) {
    const found = await page.evaluate(function (html) {
      const { head, all } = new DOMParser().parseFromString(html.replace(/<\/?noscript>/g, ''), 'text/html');
      const tags = [...head.querySelectorAll('meta, link, script')];
      return {
        policies: [...head.querySelectorAll('meta[http-equiv="Content-Security-Policy"]')].map(tag => tag.content),
        position: tags.findIndex(tag => tag.httpEquiv === 'Content-Security-Policy'), // Rules cover only what comes after them
        referrer: head.querySelector('meta[name="referrer"]')?.content,
        inline: [...all].filter(tag => tag.matches('style, script:not([src]), [style]') || tag.getAttributeNames().some(attribute => attribute.startsWith('on'))).map(tag => tag.outerHTML),
        unversioned: [...all].filter(tag => tag.matches('script, link[rel="stylesheet"]')).map(tag => tag.getAttribute('src') || tag.getAttribute('href')).filter(link => !/\?v=[0-9a-f]{8}$/.test(link)),
        waiting: [...all].filter(tag => tag.matches('script:not([defer])')).length, // The policy makes Chrome find plain scripts late, so pages load slower
        openers: [...all].filter(tag => tag.matches('a[target="_blank"]:not([rel~="noopener"])')).length,
      };
    }, read(name));
    expect(found, name).toEqual({
      policies: ["default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'none'; base-uri 'none'"],
      position: 1, referrer: 'same-origin', inline: [], unversioned: [], waiting: 0, openers: 0,
    });
  }
});

test.describe('the security policy', () => {
  test.use({ breaksPolicy: true });

  test('blocks outside and added scripts, sending data, and submitting forms', async ({ page }) => {
    await page.goto('contact.html');
    const address = page.url();
    await page.getByLabel('Name').fill('Asha');
    const { ran, sent, blocked } = await page.evaluate(async function () {
      const blocked = new Set();
      document.addEventListener('securitypolicyviolation', event => blocked.add(event.effectiveDirective));

      const outside = document.createElement('script');
      outside.src = 'https://example.com/tracker.js';
      const loaded = new Promise(resolve => {
        outside.onload = () => resolve(true);
        outside.onerror = () => resolve(false);
      });
      const added = document.createElement('script');
      added.textContent = 'window.addedScriptRan = true';
      document.body.append(outside, added);
      document.body.insertAdjacentHTML('beforeend', '<img src="missing:" onerror="window.addedScriptRan = true">');

      const sent = await fetch('about.html', { method: 'POST', body: 'x' }).then(() => true, () => false);
      try {
        document.getElementById('contactForm').submit();
      } catch (error) {
        // Firefox also throws an error when it blocks a form
      }
      const ran = await loaded || Boolean(window.addedScriptRan);
      await new Promise(resolve => setTimeout(resolve, 300));
      return { ran: ran || Boolean(window.addedScriptRan), sent, blocked: [...blocked] };
    });
    expect({ ran, sent }).toEqual({ ran: false, sent: false });
    expect(blocked).toEqual(expect.arrayContaining(['script-src-elem', 'connect-src', 'form-action']));
    expect(page.url()).toBe(address);
  });
});

test('the full shopping flow works under the security rules', async ({ page }) => {
  // The shared set-up fails this test on any policy error in the browser console.
  await page.goto('products.html?category=women');
  await page.locator('.product-card').first().getByRole('link').first().click();
  await page.getByLabel('Next image').click();
  await expect(page.locator('#carousel')).toHaveAttribute('style', /translateX\(-100%\)/);
  await page.locator('#addToCart').click();
  await page.locator('#backLink').click();
  await expect(page).toHaveURL(/category=women/);
  await page.locator('#cartLink').click();
  await page.getByLabel(/^Increase/).click();
  await page.getByRole('link', { name: 'Proceed to Demo Checkout' }).click();
  await page.getByLabel('Full Name').fill('Asha Rao');
  await page.getByLabel('Address').fill('12 Cross Road');
  await page.getByLabel('City').fill('Bengaluru');
  await page.getByLabel('State').fill('Karnataka');
  await page.getByLabel('PIN Code').fill('560001');
  await page.getByRole('button', { name: 'Place Demo Order' }).click();
  await expect(page.getByRole('heading', { name: 'Demo order complete' })).toBeVisible();
  await expect(page.locator('#cartCount')).toHaveText('0');
});

test('every local file that the site names exists, and every asset is used', async ({ page }) => {
  await page.goto('products.html');
  const photos = await page.evaluate(() => PRODUCTS.flatMap(product => product.images).flatMap(photo => [photo.src, ...getPhotoCopies(photo).map(copy => copy.src)]));
  const sources = [...PAGES, 'Tailwind/main.css', 'scripts/build-images.js'].map(read).join('\n');
  const named = [...sources.matchAll(/assets\/[\w./-]+\.(?:png|jpe?g|webp|woff2|txt)/g)].map(match => match[0]);
  const used = new Set([...photos, ...named]);
  expect([...used].filter(file => !fs.existsSync(path.join(ROOT, file)))).toEqual([]);

  const builtOutputs = [800, 1280, 1920].map(width => `assets/webp/banner/watch-banner-${width}.webp`);
  const assets = fs.readdirSync(path.join(ROOT, 'assets'), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => path.relative(ROOT, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'));
  expect(assets.filter(file => !used.has(file) && !builtOutputs.includes(file))).toEqual([]);
});
