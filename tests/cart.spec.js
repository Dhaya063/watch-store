const { test, expect, fillCart } = require('./fixtures');

test('adds watches from the list and a watch page, and remembers them', async ({ page }) => {
  await page.goto('products.html');
  await page.getByRole('button', { name: 'Add to Cart: Movado' }).click();
  await expect(page.getByText('Movado added to your cart.')).toBeVisible();
  await page.goto('product-detail.html?id=g-shock');
  await page.locator('#addToCart').click();
  await expect(page.locator('#cartCount')).toHaveText('2');
  await page.goto('cart.html');
  await expect(page.locator('#cartItems h3')).toHaveText(['Movado', 'G-Shock']);
  await expect(page.locator('#cartTotal')).toHaveText('₹90,120');
});

test('changes quantities, removes watches and shows the empty cart', async ({ page }) => {
  await fillCart(page, { movado: 1, 'g-shock': 1 });
  await page.goto('cart.html');
  await page.getByLabel('Increase G-Shock quantity').click();
  await expect(page.locator('#cartTotal')).toHaveText('₹1,05,615');
  await expect(page.locator('#cartCount')).toHaveText('3');
  await page.getByLabel('Decrease G-Shock quantity').click();
  await expect(page.getByLabel('Decrease G-Shock quantity')).toBeDisabled();
  await page.getByLabel('Remove Movado from cart').click();
  await expect(page.locator('#cartTotal')).toHaveText('₹15,495');
  await page.getByLabel('Remove G-Shock from cart').click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
  await expect(page.locator('#cartContent')).toBeHidden();
});

test('stops at 10 of each watch', async ({ page }) => {
  await fillCart(page, { movado: 10 });
  await page.goto('cart.html');
  await expect(page.getByLabel('Increase Movado quantity')).toBeDisabled();
  await page.goto('product-detail.html?id=movado');
  await page.locator('#addToCart').click();
  await expect(page.getByText('up to 10 of each watch')).toBeVisible();
  await expect(page.locator('#cartCount')).toHaveText('10');
});

test('ignores damaged or unknown saved data', async ({ page }) => {
  await fillCart(page, { nope: 1, movado: 2, coach: -3 });
  await page.goto('cart.html');
  await expect(page.locator('#cartItems h3')).toHaveText(['Movado']);
  await page.evaluate(() => localStorage.setItem('minuteMastersCart', '{broken'));
  await page.reload();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});
