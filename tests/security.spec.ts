import { test, expect } from './fixtures';

declare global {
  interface Window {
    __xss?: number;
  }
}

const XSS_NAME = '<img src=x onerror="window.__xss=1">Bob';

test.describe('Security', () => {
  test('TC-25: script in customer name is not executed @critical', async ({ pizzaPage, page }) => {
    // Known defect D-01: the name is inserted with innerHTML, so the script runs.
    // test.fail() keeps the suite green while the bug exists; once it's fixed,
    // this test will be reported as "unexpectedly passed" — then remove this line.
    test.fail(true, 'Known defect D-01: stored XSS in customer name');

    const orderId = await pizzaPage.placeOrder(XSS_NAME, { 'Margherita Pizza': 1 });

    // Name must be shown as plain text, and no script must have run
    await expect(pizzaPage.orderInfoValue('Customer')).toHaveText(XSS_NAME);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();

    // Same check for anyone who later looks the order up (stored XSS)
    await page.reload();
    await pizzaPage.lookUpOrder(orderId);
    await expect(pizzaPage.orderInfoValue('Customer')).toHaveText(XSS_NAME);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
  });
});
