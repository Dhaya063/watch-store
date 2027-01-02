// Shared set-up. Every test fails if its page reports a browser error, misses a file or sends data anywhere.
const base = require('@playwright/test');

// Stands in for Font Awesome, with icons as wide as the real ones so the layout is the same.
const ICONS = '.fas, .fab, .fa-solid { display: inline-block; width: 1.125em; }';
const TAILWIND = require.resolve('tailwindcss/dist/tailwind.min.css');

exports.expect = base.expect;

exports.test = base.test.extend({
  page: async ({ page, baseURL }, use) => {
    // The pages load two stylesheets from outside servers. Local copies keep the tests independent of them.
    await page.route('https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/**', route => route.fulfill({ path: TAILWIND }));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/**', route => route.fulfill({ contentType: 'text/css', body: ICONS }));

    const problems = [];
    page.on('pageerror', error => problems.push(`Script error: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error') {
        problems.push(`Console error: ${message.text()}`);
      }
    });
    page.on('response', response => {
      if (response.status() >= 400) {
        problems.push(`${response.status()}: ${response.url()}`);
      }
    });
    page.on('request', request => {
      const isKnown = request.url().startsWith(baseURL)
        || /^(data:|https:\/\/cdn\.jsdelivr\.net\/|https:\/\/cdnjs\.cloudflare\.com\/)/.test(request.url());
      if (request.method() !== 'GET' || !isKnown) {
        problems.push(`Unexpected request: ${request.method()} ${request.url()}`);
      }
    });

    await use(page);
    base.expect(problems).toEqual([]);
  },
});

// Puts watches in the cart before the page loads, e.g. { movado: 2 }
exports.fillCart = async function (page, quantities) {
  await page.goto('about.html');
  await page.evaluate(function (items) {
    localStorage.setItem('minuteMastersCart', JSON.stringify(items));
  }, Object.entries(quantities).map(([id, quantity]) => ({ id, quantity })));
};

exports.fillDelivery = async function (page) {
  await page.getByLabel('Full Name').fill('Asha Rao');
  await page.getByLabel('Address').fill('12/4, 2nd Cross, Indiranagar');
  await page.getByLabel('City').fill('Bengaluru');
  await page.getByLabel('State').fill('Karnataka');
  await page.getByLabel('PIN Code').fill('560 001');
};
