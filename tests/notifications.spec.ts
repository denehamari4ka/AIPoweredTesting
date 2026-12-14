import { test, expect } from './fixtures';

// The app removes the "show" class 3 seconds after a notification appears.
const DISMISS_MS = 3000;

test.describe('TC-15: notifications disappear automatically @medium', () => {
  test('success notification', async ({ pizzaPage }) => {
    await pizzaPage.increase('Margherita Pizza');
    await pizzaPage.enterName('Toast Tester');
    await pizzaPage.placeOrderButton.click();

    await expect(pizzaPage.notification).toBeVisible();
    await expect(pizzaPage.notification).toHaveClass(/\bshow\b/);
    await expect(pizzaPage.notification).toHaveClass(/\bsuccess\b/);
    const shownAt = Date.now();

    await expect(pizzaPage.notification).not.toHaveClass(/\bshow\b/, { timeout: DISMISS_MS + 2000 });
    expect(Date.now() - shownAt).toBeGreaterThan(DISMISS_MS - 1000);
  });

  test('error notification', async ({ pizzaPage }) => {
    await pizzaPage.lookUpOrder('nonexistent-id');

    await expect(pizzaPage.notification).toBeVisible();
    await expect(pizzaPage.notification).toHaveClass(/\bshow\b/);
    await expect(pizzaPage.notification).toHaveClass(/\berror\b/);
    const shownAt = Date.now();

    await expect(pizzaPage.notification).not.toHaveClass(/\bshow\b/, { timeout: DISMISS_MS + 2000 });
    expect(Date.now() - shownAt).toBeGreaterThan(DISMISS_MS - 1000);
  });
});
