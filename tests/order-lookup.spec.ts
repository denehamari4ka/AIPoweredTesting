import { test, expect } from './fixtures';

test.describe('Order lookup', () => {
  // Uses the seeded order "order-001" (John Doe, RECEIVED). Tests must not change its status.
  test('TC-09: look up a valid order by ID @critical', async ({ pizzaPage }) => {
    await expect(pizzaPage.orderDetails).toBeHidden();

    await pizzaPage.lookUpOrder('order-001');

    await expect(pizzaPage.notification).toHaveText('Order found');
    await expect(pizzaPage.notification).toHaveClass(/success/);

    await expect(pizzaPage.orderDetails).toBeVisible();
    await expect(pizzaPage.orderInfoValue('Order ID')).toHaveText('order-001');
    await expect(pizzaPage.orderInfoValue('Customer')).toHaveText('John Doe');
    await pizzaPage.expectStatus('RECEIVED');

    await expect(pizzaPage.orderContentItems).toHaveCount(2);
    await expect(pizzaPage.orderContentItem('Margherita Pizza')).toContainText('×2');
    await expect(pizzaPage.orderContentItem('Pepperoni Pizza')).toContainText('×1');
  });

  // Uses the seeded order "order-002" (Jane Smith, DELIVERING). Read-only.
  test('TC-11: pressing Enter in the Order ID field looks up the order @medium', async ({ pizzaPage }) => {
    await pizzaPage.lookUpOrder('order-002', { useEnter: true });

    await expect(pizzaPage.notification).toHaveText('Order found');
    await expect(pizzaPage.orderDetails).toBeVisible();
    await expect(pizzaPage.orderInfoValue('Order ID')).toHaveText('order-002');
    await expect(pizzaPage.orderInfoValue('Customer')).toHaveText('Jane Smith');
    await pizzaPage.expectStatus('DELIVERING');
    await expect(pizzaPage.orderContentItem('Vegetarian Delight')).toContainText('×1');
    await expect(pizzaPage.orderContentItem('BBQ Chicken Pizza')).toContainText('×1');
  });

  test.describe('TC-10: invalid order lookup @high', () => {
    test('a non-existent ID shows an error and hides the details', async ({ pizzaPage }) => {
      await pizzaPage.lookUpOrder('nonexistent-id');

      await expect(pizzaPage.notification).toHaveText("Order not found: Order with ID 'nonexistent-id' not found");
      await expect(pizzaPage.notification).toHaveClass(/error/);
      await expect(pizzaPage.orderDetails).toBeHidden();
    });

    test('a failed lookup hides details from a previous lookup', async ({ pizzaPage }) => {
      await pizzaPage.lookUpOrder('order-001');
      await expect(pizzaPage.orderDetails).toBeVisible();

      await pizzaPage.lookUpOrder('nonexistent-id');

      await expect(pizzaPage.notification).toContainText('Order not found');
      await expect(pizzaPage.orderDetails).toBeHidden();
    });

    test('an empty ID shows "Please enter an order ID" without calling the API', async ({ pizzaPage, page }) => {
      let apiCalled = false;
      page.on('request', r => {
        if (r.url().includes('/api/orders/')) apiCalled = true;
      });

      await pizzaPage.lookUpOrder('');

      await expect(pizzaPage.notification).toHaveText('Please enter an order ID');
      await expect(pizzaPage.notification).toHaveClass(/error/);
      await expect(pizzaPage.orderDetails).toBeHidden();
      expect(apiCalled).toBe(false);
    });
  });
});
