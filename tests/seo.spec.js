const { test, expect, fillCart, fillDelivery } = require('./fixtures');

const SITE = 'https://dhaya063.github.io/watch-store/';
const WATCHES = ['movado', 'g-shock', 'coach', 'cerruti', 'balmain', 'milus', 'michael-kors', 'u-boat', 'tommy-hilfiger'];
const MAIN_PAGES = ['', 'products.html', 'about.html', 'contact.html'];
const WATCH_PAGES = WATCHES.map(id => `product-detail.html?id=${id}`);

// Every value of every tag, so a repeated tag is noticed.
const readTags = page => page.evaluate(function () {
  const list = (selector, attribute) => [...document.head.querySelectorAll(selector)].map(tag => tag.getAttribute(attribute));
  return {
    title: document.title,
    description: list('meta[name="description"]', 'content'),
    canonical: list('link[rel="canonical"]', 'href'),
    robots: list('meta[name="robots"]', 'content'),
    sharing: Object.fromEntries([...document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')].map(tag => [tag.getAttribute('property') || tag.name, tag.content])),
    sharingCount: document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').length,
  };
});

test('public pages and watches have unique text and their own canonical address', async ({ page }) => {
  const titles = new Set();
  const descriptions = new Set();
  for (const address of [...MAIN_PAGES, ...WATCH_PAGES]) {
    await page.goto(`/${address}`);
    const tags = await readTags(page);
    expect(tags.canonical, address).toEqual([SITE + address]);
    expect(tags.robots, address).toEqual([]);
    expect(tags.title, address).toMatch(/Demo/);
    expect(tags.description, address).toHaveLength(1);
    expect(tags.description[0], address).toMatch(/demonstration (watch )?store/);
    titles.add(tags.title);
    descriptions.add(tags.description[0]);
  }
  expect(titles.size).toBe(13);
  expect(descriptions.size).toBe(13);
});

test('search text names the watch on the page', async ({ page }) => {
  for (const address of WATCH_PAGES) {
    await page.goto(address);
    const name = await page.locator('#productName').textContent();
    const { title, description } = await readTags(page);
    expect(title).toContain(name);
    expect(description[0]).toContain(name);
  }
});

test('filters and extra address parts keep the same canonical address', async ({ page }) => {
  await page.goto('products.html?search=coach&category=women');
  expect((await readTags(page)).canonical).toEqual([`${SITE}products.html`]);
  await page.goto('product-detail.html?utm_source=mail&id=coach#main');
  expect((await readTags(page)).canonical).toEqual([`${SITE}product-detail.html?id=coach`]);
});

test('cart, checkout and unknown watches stay out of search results', async ({ page }) => {
  for (const address of ['404.html', 'cart.html', 'checkout.html', 'checkout.html?id=movado', 'product-detail.html', 'product-detail.html?id=nope', 'product-detail.html?id=MOVADO']) {
    await page.goto(address);
    const { robots, canonical } = await readTags(page);
    expect(robots, address).toEqual(['noindex']);
    expect(canonical, address).toEqual([]);
  }
});

test('shared links show the approved preview, even without scripts', async ({ page, request }) => {
  const readSource = async function (address) {
    const source = await (await request.get(`/${address}`)).text();
    await page.goto('about.html');
    return page.evaluate(function (html) {
      const { head } = new DOMParser().parseFromString(html, 'text/html');
      const tags = [...head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')].map(tag => [tag.getAttribute('property') || tag.name, tag.content]);
      return { title: head.querySelector('title').textContent, description: head.querySelector('meta[name="description"]')?.content, count: tags.length, tags: Object.fromEntries(tags) };
    }, source);
  };

  const common = {
    'og:type': 'website',
    'og:site_name': 'Minute Masters',
    'og:image': `${SITE}assets/social/minute-masters-sharing.png`,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': 'Minute Masters logo on a blue background, with the words Demonstration watch store',
    'twitter:card': 'summary_large_image',
  };
  let home;
  for (const address of MAIN_PAGES) {
    const { title, description, count, tags } = await readSource(address);
    expect(tags, address).toEqual({ ...common, 'og:title': title, 'og:description': description, 'og:url': SITE + address });
    expect(count, address).toBe(10);
    home = home || tags;
  }

  // One general preview for every watch. No og:url, because it would point them all at the same page.
  const watch = await readSource('product-detail.html?id=movado');
  expect(watch.tags).toEqual({ ...common, 'og:title': home['og:title'], 'og:description': home['og:description'] });
  expect(watch.count).toBe(9);

  const size = await page.evaluate(async function () {
    const image = new Image();
    image.src = 'assets/social/minute-masters-sharing.png';
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  });
  expect(size).toEqual([1200, 630]);
});

test('the sitemap lists exactly the public pages and the watches in the catalogue', async ({ page, request }) => {
  const source = await (await request.get('/sitemap.xml')).text();
  await page.goto('products.html');
  const { root, addresses, watches } = await page.evaluate(function (xml) {
    const map = new DOMParser().parseFromString(xml, 'application/xml');
    return {
      root: `${map.documentElement.namespaceURI} ${map.documentElement.localName}`,
      addresses: [...map.querySelectorAll('url > loc')].map(loc => loc.textContent),
      watches: PRODUCTS.map(product => `product-detail.html?id=${product.id}`),
    };
  }, source);
  expect(root).toBe('http://www.sitemaps.org/schemas/sitemap/0.9 urlset');
  expect(addresses).toEqual([...MAIN_PAGES, ...watches].map(address => SITE + address));

  for (const address of addresses) {
    await page.goto(address.replace(SITE, '/'));
    expect((await readTags(page)).canonical).toEqual([address]);
  }
});

test('each page has one visible main heading and skips no heading level', async ({ page }) => {
  const check = async function (heading) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText([heading]);
    const levels = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(tag => tag.getClientRects().length).map(tag => Number(tag.tagName[1])));
    levels.forEach((level, index) => expect(level - (levels[index - 1] || 0), `${heading}: ${levels}`).toBeLessThanOrEqual(1));
  };
  for (const [address, heading] of [
    ['404.html', 'Page not found'],
    ['index.html', 'Welcome to Our Store'],
    ['products.html', 'All Products'],
    ['about.html', 'About Us'],
    ['contact.html', 'Contact'],
    ['product-detail.html?id=movado', 'Movado'],
    ['product-detail.html?id=nope', 'Watch not found'],
    ['checkout.html', 'Nothing to check out'],
    ['checkout.html?id=movado', 'Demo Checkout'],
  ]) {
    await page.goto(address);
    await check(heading);
  }
  await fillCart(page, { movado: 1 });
  await page.goto('cart.html');
  await check('Your Cart');
  await page.goto('checkout.html');
  await fillDelivery(page);
  await page.getByRole('button', { name: 'Place Demo Order' }).click();
  await check('Demo order complete');
});
