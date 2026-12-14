import { type Page, type Locator, expect } from '@playwright/test';

/** Page Object for the staff login page (/login.html) and protected page (/protected.html). */
export class LoginPage {
  readonly page: Page;

  // Login page
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  // Protected page
  readonly logoutButton: Locator;
  readonly protectedHeading: Locator;
  readonly protectedCards: Locator;
  readonly authRequiredMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    this.usernameInput = page.getByLabel('Username:');
    this.passwordInput = page.getByLabel('Password:');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.errorMessage = page.locator('#login-error');

    this.logoutButton = page.getByRole('button', { name: /Logout/ });
    this.protectedHeading = page.getByRole('heading', { name: /Protected Area/ });
    this.protectedCards = page.locator('.protected-card');
    this.authRequiredMessage = page.locator('#auth-required-msg');
  }

  async goto() {
    await this.page.goto('/login.html');
  }

  async gotoProtected() {
    await this.page.goto('/protected.html');
  }

  async login(username: string, password: string, { useEnter = false } = {}) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    if (useEnter) {
      await this.passwordInput.press('Enter');
    } else {
      await this.loginButton.click();
    }
  }

  protectedCard(label: string): Locator {
    return this.protectedCards.filter({ has: this.page.locator('.protected-label', { hasText: label }) });
  }

  async authToken(): Promise<string | null> {
    return this.page.evaluate(() => localStorage.getItem('auth_token'));
  }

  async expectOnProtectedPage() {
    await expect(this.page).toHaveURL(/\/protected\.html$/);
    await expect(this.logoutButton).toBeVisible();
    await expect(this.protectedCards).toHaveCount(4);
  }
}
