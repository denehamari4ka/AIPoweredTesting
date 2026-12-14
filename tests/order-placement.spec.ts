import { test, expect } from './fixtures';

test.describe('Order placement', () => {
  test.describe('TC-05: Place Order button is disabled @high', () => {
    test('on page load with an empty cart and no name', async ({ pizzaPage }) => {
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
    });

    test('with only a name', async ({ pizzaPage }) => {
      await pizzaPage.enterName('Alice');
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
    });

    test('with only an item in the cart', async ({ pizzaPage }) => {
      await pizzaPage.increase('Margherita Pizza');
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
    });

    test('with an item and a name made only of spaces', async ({ pizzaPage }) => {
      await pizzaPage.increase('Margherita Pizza');
      await pizzaPage.enterName('   ');
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
    });
  });

  test.describe('TC-06: Place Order button is enabled @high', () => {
    test('with a name and at least one item', async ({ pizzaPage }) => {
      await pizzaPage.enterName('Alice');
      await pizzaPage.increase('Margherita Pizza');
      await expect(pizzaPage.placeOrderButton).toBeEnabled();
    });

    test('is disabled again when the name is cleared', async ({ pizzaPage }) => {
      await pizzaPage.enterName('Alice');
      await pizzaPage.increase('Margherita Pizza');
      await expect(pizzaPage.placeOrderButton).toBeEnabled();

      await pizzaPage.enterName('');
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
    });

    test('is disabled again when the last item is removed', async ({ pizzaPage }) => {
      await pizzaPage.enterName('Alice');
      await pizzaPage.increase('Margherita Pizza');
      await expect(pizzaPage.placeOrderButton).toBeEnabled();

      await pizzaPage.removeFromCart('Margherita Pizza');
      await expect(pizzaPage.placeOrderButton).toBeDisabled();
    });
  });

  test('TC-07: successful order placement @critical', async ({ pizzaPage }) => {
    // Arrange: name + 2x Pepperoni
    await pizzaPage.enterName('Alice');
    await pizzaPage.increase('Pepperoni Pizza', 2);
    await expect(pizzaPage.placeOrderButton).toBeEnabled();

    // Act
    await pizzaPage.placeOrderButton.click();

    // Success notification with the new order ID
    await expect(pizzaPage.notification).toHaveClass(/success/);
    await expect(pizzaPage.notification).toHaveText(/^Order placed successfully! Order ID: order-\d+-\d+$/);

    // Cart and name are cleared, button disabled again
    await expect(pizzaPage.customerNameInput).toBeEmpty();
    await expect(pizzaPage.emptyCartMessage).toBeVisible();
    await expect(pizzaPage.totalItems).toHaveText('0');
    await expect(pizzaPage.quantityOf('Pepperoni Pizza')).toHaveText('0');
    await expect(pizzaPage.placeOrderButton).toBeDisabled();

    // Lookup field is auto-filled and details are shown
    const orderId = await pizzaPage.orderIdInput.inputValue();
    expect(orderId).toMatch(/^order-\d+-\d+$/);
    await expect(pizzaPage.notification).toContainText(orderId);

    await expect(pizzaPage.orderDetails).toBeVisible();
    await expect(pizzaPage.orderInfoValue('Order ID')).toHaveText(orderId);
    await expect(pizzaPage.orderInfoValue('Customer')).toHaveText('Alice');
    await pizzaPage.expectStatus('RECEIVED');
    await expect(pizzaPage.orderContentItems).toHaveCount(1);
    await expect(pizzaPage.orderContentItem('Pepperoni Pizza')).toContainText('×2');
  });

  test('TC-08: order with several different pizzas @medium', async ({ pizzaPage, page }) => {
    await pizzaPage.increase('Margherita Pizza', 1);
    await pizzaPage.increase('BBQ Chicken Pizza', 2);
    await pizzaPage.enterName('Multi Item');
    await expect(pizzaPage.totalItems).toHaveText('3');

    const orderRequest = page.waitForRequest(r => r.method() === 'POST' && r.url().endsWith('/api/orders'));
    const orderResponse = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/orders'));
    await pizzaPage.placeOrderButton.click();

    // The API receives both items
    expect((await orderRequest).postDataJSON()).toEqual({
      sender: 'Multi Item',
      contents: [
        { name: 'Margherita Pizza', quantity: 1 },
        { name: 'BBQ Chicken Pizza', quantity: 2 },
      ],
    });
    expect((await orderResponse).status()).toBe(201);

    // The order details show both items with the right quantities
    await expect(pizzaPage.orderContentItems).toHaveCount(2);
    await expect(pizzaPage.orderContentItem('Margherita Pizza')).toContainText('×1');
    await expect(pizzaPage.orderContentItem('BBQ Chicken Pizza')).toContainText('×2');
  });

  test('TC-26: double-clicking Place Order creates only one order @medium', async ({ pizzaPage, page }) => {
    // Known defect D-02: the button isn't disabled while the request is in progress.
    // Remove this line once the bug is fixed.
    test.fail(true, 'Known defect D-02: double-click creates two orders');

    // Slow the order request down (like a real network) so the second click always lands
    // while the first request is still pending. Against a fast local server the first
    // response can arrive between the two clicks, which hides the bug.
    let orderPosts = 0;
    await page.route('**/api/orders', async route => {
      if (route.request().method() !== 'POST') return route.continue();
      orderPosts++;
      await new Promise(resolve => setTimeout(resolve, 500));
      await route.continue();
    });

    await pizzaPage.increase('Margherita Pizza');
    await pizzaPage.enterName('Double Click');
    await pizzaPage.placeOrderButton.dblclick();

    await expect(pizzaPage.notification).toContainText('Order placed successfully!');
    await page.waitForLoadState('networkidle');
    expect(orderPosts).toBe(1);
  });
});
