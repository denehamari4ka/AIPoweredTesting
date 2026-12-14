import { type Page, type Locator, expect } from '@playwright/test';

export type PizzaName =
  | 'Margherita Pizza'
  | 'Pepperoni Pizza'
  | 'Quattro Stagioni'
  | 'Vegetarian Delight'
  | 'BBQ Chicken Pizza';

export type OrderStatus = 'RECEIVED' | 'DELIVERING' | 'DELIVERED' | 'CANCELED';

/** Page Object for the Awesome Pizza single-page app at "/". */
export class PizzaPage {
  readonly page: Page;

  // Header
  readonly themeToggle: Locator;
  readonly loginLink: Locator;

  // Menu
  readonly menuItems: Locator;

  // Order form / cart
  readonly customerNameInput: Locator;
  readonly cartItems: Locator;
  readonly emptyCartMessage: Locator;
  readonly totalItems: Locator;
  readonly placeOrderButton: Locator;

  // Order management
  readonly orderIdInput: Locator;
  readonly lookUpOrderButton: Locator;
  readonly orderDetails: Locator;
  readonly statusBadge: Locator;
  readonly orderContentItems: Locator;
  readonly markAsDeliveringButton: Locator;
  readonly markAsDeliveredButton: Locator;
  readonly cancelOrderButton: Locator;

  // Notifications
  readonly notification: Locator;

  constructor(page: Page) {
    this.page = page;

    this.themeToggle = page.getByRole('button', { name: 'Toggle dark theme' });
    this.loginLink = page.getByRole('link', { name: /Login/ });

    this.menuItems = page.locator('#menu-container .menu-item');

    this.customerNameInput = page.getByLabel('Your Name:');
    this.cartItems = page.locator('#cart-items .cart-item');
    this.emptyCartMessage = page.getByText('Your cart is empty');
    this.totalItems = page.locator('#total-items');
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order' });

    this.orderIdInput = page.getByLabel('Order ID:');
    this.lookUpOrderButton = page.getByRole('button', { name: 'Look Up Order' });
    this.orderDetails = page.locator('#order-details');
    this.statusBadge = this.orderDetails.locator('.status-badge');
    this.orderContentItems = this.orderDetails.locator('.content-item');
    this.markAsDeliveringButton = this.orderDetails.getByRole('button', { name: 'Mark as Delivering' });
    this.markAsDeliveredButton = this.orderDetails.getByRole('button', { name: 'Mark as Delivered' });
    this.cancelOrderButton = this.orderDetails.getByRole('button', { name: 'Cancel Order' });

    this.notification = page.locator('#notification');
  }

  // ---------- Navigation ----------

  async goto() {
    await this.page.goto('/');
    await expect(this.menuItems).toHaveCount(5);
  }

  // ---------- Menu ----------

  menuItem(name: PizzaName): Locator {
    return this.menuItems.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  quantityOf(name: PizzaName): Locator {
    return this.menuItem(name).locator('.quantity-display');
  }

  async increase(name: PizzaName, times = 1) {
    for (let i = 0; i < times; i++) {
      await this.menuItem(name).getByRole('button', { name: '+' }).click();
    }
  }

  async decrease(name: PizzaName, times = 1) {
    for (let i = 0; i < times; i++) {
      await this.menuItem(name).getByRole('button', { name: '−' }).click();
    }
  }

  // ---------- Cart ----------

  cartItem(name: PizzaName): Locator {
    return this.cartItems.filter({ hasText: name });
  }

  async removeFromCart(name: PizzaName) {
    await this.cartItem(name).getByRole('button', { name: 'Remove' }).click();
  }

  // ---------- Order placement ----------

  async enterName(name: string) {
    await this.customerNameInput.fill(name);
  }

  /** Fills the cart and name, places the order, and returns the new order ID. */
  async placeOrder(customer: string, items: Partial<Record<PizzaName, number>>): Promise<string> {
    for (const [pizza, qty] of Object.entries(items) as [PizzaName, number][]) {
      await this.increase(pizza, qty);
    }
    await this.enterName(customer);
    await this.placeOrderButton.click();

    await expect(this.notification).toContainText('Order placed successfully! Order ID: order-');
    await expect(this.orderIdInput).not.toBeEmpty();
    return this.orderIdInput.inputValue();
  }

  // ---------- Order management ----------

  async lookUpOrder(orderId: string, { useEnter = false } = {}) {
    await this.orderIdInput.fill(orderId);
    if (useEnter) {
      await this.orderIdInput.press('Enter');
    } else {
      await this.lookUpOrderButton.click();
    }
  }

  /** The value shown for a label in the order details panel ("Order ID", "Customer", "Status"). */
  orderInfoValue(label: 'Order ID' | 'Customer' | 'Status'): Locator {
    return this.orderDetails
      .locator('.order-info-item')
      .filter({ has: this.page.locator('.order-info-label', { hasText: label }) })
      .locator('.order-info-value');
  }

  orderContentItem(name: PizzaName): Locator {
    return this.orderContentItems.filter({ hasText: name });
  }

  async expectStatus(status: OrderStatus) {
    await expect(this.statusBadge).toHaveText(status);
    await expect(this.statusBadge).toHaveClass(new RegExp(`status-${status.toLowerCase()}`));
  }
}
