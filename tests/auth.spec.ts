import { test, expect } from './fixtures';

test.describe('Staff login', () => {
  test('TC-21: valid credentials open the protected page @critical', async ({ pizzaPage, loginPage, page }) => {
    // Start from the homepage and follow the Login link
    await pizzaPage.loginLink.click();
    await expect(page).toHaveURL(/\/login\.html$/);

    await loginPage.login('user', 'pass');

    await loginPage.expectOnProtectedPage();
    await expect(loginPage.protectedHeading).toBeVisible();
    for (const label of ['Secret Recipes', 'Staff Discount', 'VIP Code', 'Delivery Note']) {
      await expect(loginPage.protectedCard(label)).toBeVisible();
    }
    await expect(loginPage.authRequiredMessage).toBeHidden();
    expect(await loginPage.authToken()).toBeTruthy();
  });

  test('TC-21: pressing Enter in the password field also logs in', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('user', 'pass', { useEnter: true });
    await loginPage.expectOnProtectedPage();
  });

  test.describe('TC-22: invalid credentials @high', () => {
    const cases = [
      { title: 'wrong password', username: 'user', password: 'wrong' },
      { title: 'unknown user', username: 'admin', password: 'pass' },
      { title: 'empty fields', username: '', password: '' },
    ];

    for (const { title, username, password } of cases) {
      test(title, async ({ loginPage, page }) => {
        await loginPage.goto();
        await expect(loginPage.errorMessage).toBeHidden();

        await loginPage.login(username, password);

        await expect(loginPage.errorMessage).toBeVisible();
        await expect(loginPage.errorMessage).toHaveText('Invalid username or password');
        await expect(page).toHaveURL(/\/login\.html$/);
        expect(await loginPage.authToken()).toBeNull();
      });
    }
  });

  test.describe('TC-23: protected page access and logout @high', () => {
    test('protected page shows a login prompt without a token', async ({ loginPage }) => {
      await loginPage.gotoProtected();

      await expect(loginPage.authRequiredMessage).toBeVisible();
      await expect(loginPage.authRequiredMessage.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', 'login.html');
      await expect(loginPage.protectedCards).toHaveCount(0);
      await expect(loginPage.logoutButton).toBeHidden();
    });

    test('logout removes the token and returns to the login page', async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login('user', 'pass');
      await loginPage.expectOnProtectedPage();

      await loginPage.logoutButton.click();

      await expect(page).toHaveURL(/\/login\.html$/);
      expect(await loginPage.authToken()).toBeNull();

      // The staff data is no longer accessible
      await loginPage.gotoProtected();
      await expect(loginPage.authRequiredMessage).toBeVisible();
      await expect(loginPage.protectedCards).toHaveCount(0);
    });
  });
});
