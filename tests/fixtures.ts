import { test as base } from '@playwright/test';
import { PizzaPage } from './pages/PizzaPage';
import { LoginPage } from './pages/LoginPage';

type Pages = {
  pizzaPage: PizzaPage;
  loginPage: LoginPage;
};

/** `test` with ready-to-use page objects. `pizzaPage` is already opened at "/". */
export const test = base.extend<Pages>({
  pizzaPage: async ({ page }, use) => {
    const pizzaPage = new PizzaPage(page);
    await pizzaPage.goto();
    await use(pizzaPage);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect } from '@playwright/test';
