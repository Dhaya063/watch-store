const { test, expect, fillCart, fillDelivery } = require('./fixtures');

const placeOrder = page => page.getByRole('button', { name: 'Place Demo Order' }).click();

test('orders the cart, empties it and keeps no personal details', async ({ page }) => {
  await fillCart(page, { movado: 2, coach: 1 });
  await page.goto('cart.html');
  await page.getByRole('link', { name: 'Proceed to Demo Checkout' }).click();
  await expect(page.locator('#demoNotice')).toBeVisible();
  await expect(page.locator('#checkoutSubtotal')).toHaveText('₹1,72,245');
  await fillDelivery(page);
  await placeOrder(page);

  await expect(page.getByRole('heading', { name: 'Demo order complete' })).toBeVisible();
  await expect(page.locator('#orderComplete [data-order-total]')).toHaveText('₹1,72,245');
  await expect(page.locator('#deliveryDetails')).toContainText('Bengaluru, Karnataka 560001');
  await expect(page.locator('#cartCount')).toHaveText('0');
  const saved = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, history.state, document.cookie, location.href]));
  expect(saved).not.toMatch(/Asha|Indiranagar|560/);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Demo order complete' })).toBeVisible();
  await expect(page.locator('#deliveryDetails')).toBeEmpty();
});

test('Buy Now orders one watch and leaves the cart alone', async ({ page }) => {
  await fillCart(page, { coach: 2 });
  await page.goto('product-detail.html?id=g-shock');
  await page.getByRole('link', { name: 'Buy Now' }).click();
  await expect(page.locator('#checkoutItems h3')).toHaveText(['G-Shock']);
  await fillDelivery(page);
  await placeOrder(page);
  await expect(page.getByRole('heading', { name: 'Demo order complete' })).toBeVisible();
  await expect(page.locator('#orderComplete [data-order-total]')).toHaveText('₹15,495');
  await expect(page.locator('#cartCount')).toHaveText('2');
});

test('an empty form shows five errors, and a bad PIN code is refused', async ({ page }) => {
  await page.goto('checkout.html?id=movado');
  await placeOrder(page);
  await expect(page.locator('#checkoutForm [aria-invalid="true"]')).toHaveCount(5);
  await expect(page.getByLabel('Full Name')).toBeFocused();
  await fillDelivery(page);
  await page.getByLabel('PIN Code').fill('012345');
  await placeOrder(page);
  await expect(page.locator('#pinCodeError')).toHaveText('Enter a 6-digit PIN code, such as 560001.');
  await expect(page.locator('#orderComplete')).toBeHidden();
});

test('an empty cart or unknown watch cannot be checked out', async ({ page }) => {
  await page.goto('checkout.html');
  await expect(page.getByRole('heading', { name: 'Nothing to check out' })).toBeVisible();
  await expect(page.locator('#checkoutForm')).toBeHidden();
  await page.goto('checkout.html?id=nope');
  await expect(page.getByRole('heading', { name: 'Watch not found' })).toBeVisible();
  await expect(page.locator('#checkoutForm')).toBeHidden();
});
