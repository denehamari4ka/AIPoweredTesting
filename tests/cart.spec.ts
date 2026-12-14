import { test, expect } from './fixtures';

test.describe('Cart', () => {
  test('TC-02: adding an item updates the menu, cart and total @high', async ({ pizzaPage }) => {
    await expect(pizzaPage.emptyCartMessage).toBeVisible();
    await expect(pizzaPage.totalItems).toHaveText('0');

    await pizzaPage.increase('Margherita Pizza');

    await expect(pizzaPage.quantityOf('Margherita Pizza')).toHaveText('1');
    await expect(pizzaPage.emptyCartMessage).toBeHidden();
    await expect(pizzaPage.cartItems).toHaveCount(1);
    await expect(pizzaPage.cartItem('Margherita Pizza')).toContainText('Quantity: 1');
    await expect(pizzaPage.cartItem('Margherita Pizza').getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(pizzaPage.totalItems).toHaveText('1');

    // Other items are not affected
    await expect(pizzaPage.quantityOf('Pepperoni Pizza')).toHaveText('0');
  });

  test('TC-03: reducing quantity to zero removes the item from the cart @medium', async ({ pizzaPage }) => {
    await pizzaPage.increase('Margherita Pizza');
    await expect(pizzaPage.cartItem('Margherita Pizza')).toBeVisible();

    await pizzaPage.decrease('Margherita Pizza');

    await expect(pizzaPage.quantityOf('Margherita Pizza')).toHaveText('0');
    await expect(pizzaPage.cartItems).toHaveCount(0);
    await expect(pizzaPage.emptyCartMessage).toBeVisible();
    await expect(pizzaPage.totalItems).toHaveText('0');

    // Clicking − again never makes the quantity negative
    await pizzaPage.decrease('Margherita Pizza');
    await expect(pizzaPage.quantityOf('Margherita Pizza')).toHaveText('0');
    await expect(pizzaPage.emptyCartMessage).toBeVisible();
    await expect(pizzaPage.totalItems).toHaveText('0');
  });

  test('TC-03: decreasing from 2 to 1 keeps the item in the cart', async ({ pizzaPage }) => {
    await pizzaPage.increase('Margherita Pizza', 2);
    await pizzaPage.decrease('Margherita Pizza');

    await expect(pizzaPage.quantityOf('Margherita Pizza')).toHaveText('1');
    await expect(pizzaPage.cartItem('Margherita Pizza')).toContainText('Quantity: 1');
    await expect(pizzaPage.totalItems).toHaveText('1');
  });

  test('TC-04: Remove button removes only that item @medium', async ({ pizzaPage }) => {
    await pizzaPage.increase('Margherita Pizza', 2);
    await pizzaPage.increase('Pepperoni Pizza', 3);
    await expect(pizzaPage.cartItems).toHaveCount(2);
    await expect(pizzaPage.totalItems).toHaveText('5');

    await pizzaPage.removeFromCart('Margherita Pizza');

    await expect(pizzaPage.cartItem('Margherita Pizza')).toHaveCount(0);
    await expect(pizzaPage.quantityOf('Margherita Pizza')).toHaveText('0');

    // The other item is untouched and the total is recalculated
    await expect(pizzaPage.cartItems).toHaveCount(1);
    await expect(pizzaPage.cartItem('Pepperoni Pizza')).toContainText('Quantity: 3');
    await expect(pizzaPage.quantityOf('Pepperoni Pizza')).toHaveText('3');
    await expect(pizzaPage.totalItems).toHaveText('3');
  });
});
