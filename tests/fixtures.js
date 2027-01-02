// Shared set-up. Every test fails if its page reports a browser error, misses a file or sends data anywhere.
const base = require('@playwright/test');

exports.expect = base.expect;

exports.test = base.test.extend({
  wrongAddresses: [[], { option: true }], // Addresses that a test expects to be missing
  breaksPolicy: [false, { option: true }], // True if a test tries things that the security policy must block

  page: async ({ page, baseURL, wrongAddresses, breaksPolicy }, use) => {
    const isExpected = url => wrongAddresses.includes(url.replace(baseURL, ''));
    // Every outside server is blocked, so the tests also prove that the site needs none.
    await page.route(url => !url.href.startsWith(baseURL), route => route.abort());

    const problems = [];
    page.on('pageerror', error => problems.push(`Script error: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error' && !isExpected(message.location().url)) {
        problems.push(`Console error: ${message.text()}`);
      }
    });
    page.on('response', response => {
      if (response.status() >= 400 && !isExpected(response.url())) {
        problems.push(`${response.status()}: ${response.url()}`);
      }
    });
    page.on('request', request => {
      const isKnown = /^(data|blob):/.test(request.url()) || request.url().startsWith(baseURL);
      if (request.method() !== 'GET' || !isKnown) {
        problems.push(`Unexpected request: ${request.method()} ${request.url()}`);
      }
    });

    await use(page);
    base.expect(problems.filter(problem => !breaksPolicy || problem.startsWith('Script error'))).toEqual([]);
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
