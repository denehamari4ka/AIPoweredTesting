import { test, expect } from './fixtures';

// Each test creates its own order so the seeded orders are never changed.
test.describe('Order status lifecycle', () => {
  test('TC-12: RECEIVED → DELIVERING @critical', async ({ pizzaPage }) => {
    await pizzaPage.placeOrder('Status Tester', { 'Margherita Pizza': 1 });
    await pizzaPage.expectStatus('RECEIVED');
    await expect(pizzaPage.markAsDeliveringButton).toBeVisible();
    await expect(pizzaPage.cancelOrderButton).toBeVisible();

    await pizzaPage.markAsDeliveringButton.click();

    await expect(pizzaPage.notification).toHaveText('Order status updated to DELIVERING');
    await pizzaPage.expectStatus('DELIVERING');
    await expect(pizzaPage.markAsDeliveredButton).toBeVisible();
    await expect(pizzaPage.markAsDeliveringButton).toBeHidden();
    await expect(pizzaPage.cancelOrderButton).toBeHidden();
  });

  test('TC-13: DELIVERING → DELIVERED @critical', async ({ pizzaPage }) => {
    const orderId = await pizzaPage.placeOrder('Status Tester', { 'BBQ Chicken Pizza': 1 });
    await pizzaPage.markAsDeliveringButton.click();
    await pizzaPage.expectStatus('DELIVERING');

    await pizzaPage.markAsDeliveredButton.click();

    await expect(pizzaPage.notification).toHaveText('Order status updated to DELIVERED');
    await pizzaPage.expectStatus('DELIVERED');
    await expect(pizzaPage.orderDetails.getByRole('button')).toHaveCount(0);

    // The new status is stored on the server
    await pizzaPage.page.reload();
    await pizzaPage.lookUpOrder(orderId);
    await pizzaPage.expectStatus('DELIVERED');
  });

  test('TC-14: RECEIVED → CANCELED @critical', async ({ pizzaPage }) => {
    await pizzaPage.placeOrder('Status Tester', { 'Quattro Stagioni': 1 });
    await pizzaPage.expectStatus('RECEIVED');

    await pizzaPage.cancelOrderButton.click();

    await expect(pizzaPage.notification).toHaveText('Order status updated to CANCELED');
    await pizzaPage.expectStatus('CANCELED');
    await expect(pizzaPage.orderDetails.getByRole('button')).toHaveCount(0);
  });
});
