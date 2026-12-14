import { test, expect } from './fixtures';
import { PizzaPage, type PizzaName } from './pages/PizzaPage';

const MENU: PizzaName[] = [
  'Margherita Pizza',
  'Pepperoni Pizza',
  'Quattro Stagioni',
  'Vegetarian Delight',
  'BBQ Chicken Pizza',
];

test.describe('Menu', () => {
  test('TC-01: menu loads with 5 pizzas from the API @high', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));

    // Open the page ourselves so we can also check the API response
    const menuResponse = page.waitForResponse('**/api/daily-menu');
    await page.goto('/');
    expect((await menuResponse).status()).toBe(200);

    await expect(page).toHaveTitle('Awesome Pizza - Order Online');
    await expect(page.getByRole('heading', { name: "Today's Menu" })).toBeVisible();

    const menuItems = page.locator('#menu-container .menu-item');
    await expect(menuItems.locator('h3')).toHaveText(MENU);

    for (const name of MENU) {
      const item = menuItems.filter({ has: page.getByRole('heading', { name, exact: true }) });

      const image = item.getByRole('img', { name });
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

      await expect(item.locator('p')).not.toBeEmpty();
      await expect(item.getByRole('button', { name: '−' })).toBeVisible();
      await expect(item.getByRole('button', { name: '+' })).toBeVisible();
      await expect(item.locator('.quantity-display')).toHaveText('0');
    }

    expect(errors).toEqual([]);
  });

  // These tests use `page` (not the `pizzaPage` fixture), because the fixture waits for 5 menu items.
  test.describe('TC-27: menu fails to load @low', () => {
    test('network error shows "Error loading menu" and the rest of the page still works', async ({ page }) => {
      await page.route('**/api/daily-menu', route => route.abort());
      const pizzaPage = new PizzaPage(page);

      await page.goto('/');

      await expect(pizzaPage.notification).toHaveText('Error loading menu');
      await expect(pizzaPage.notification).toHaveClass(/error/);
      await expect(pizzaPage.menuItems).toHaveCount(0);

      // The order form and order lookup are still usable
      await expect(pizzaPage.emptyCartMessage).toBeVisible();
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
      await pizzaPage.lookUpOrder('order-001');
      await expect(pizzaPage.orderInfoValue('Customer')).toHaveText('John Doe');
    });

    test('API answer with success:false shows "Failed to load menu"', async ({ page }) => {
      await page.route('**/api/daily-menu', route =>
        route.fulfill({ status: 500, json: { success: false, message: 'Server error' } }),
      );
      const pizzaPage = new PizzaPage(page);

      await page.goto('/');

      await expect(pizzaPage.notification).toHaveText('Failed to load menu');
      await expect(pizzaPage.menuItems).toHaveCount(0);
    });
  });
});
