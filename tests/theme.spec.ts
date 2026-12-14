import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

const MOON = '🌙';
const SUN = '☀️';

const htmlTheme = (page: Page) => page.locator('html');
const savedTheme = (page: Page) => page.evaluate(() => localStorage.getItem('theme'));

test.describe('Theme toggle', () => {
  test('TC-16: switch from light to dark @low', async ({ pizzaPage, page }) => {
    // Starts in light mode
    await expect(htmlTheme(page)).not.toHaveAttribute('data-theme');
    await expect(pizzaPage.themeToggle).toHaveText(MOON);

    await pizzaPage.themeToggle.click();

    await expect(htmlTheme(page)).toHaveAttribute('data-theme', 'dark');
    await expect(pizzaPage.themeToggle).toHaveText(SUN);
    expect(await savedTheme(page)).toBe('dark');
  });

  test('TC-17: switch from dark back to light @low', async ({ pizzaPage, page }) => {
    await pizzaPage.themeToggle.click();
    await expect(htmlTheme(page)).toHaveAttribute('data-theme', 'dark');

    await pizzaPage.themeToggle.click();

    await expect(htmlTheme(page)).not.toHaveAttribute('data-theme');
    await expect(pizzaPage.themeToggle).toHaveText(MOON);
    expect(await savedTheme(page)).toBe('light');
  });

  test('TC-18: dark theme is kept after reload @low', async ({ pizzaPage, page }) => {
    await pizzaPage.themeToggle.click();
    await expect(htmlTheme(page)).toHaveAttribute('data-theme', 'dark');

    await page.reload();

    await expect(htmlTheme(page)).toHaveAttribute('data-theme', 'dark');
    await expect(pizzaPage.themeToggle).toHaveText(SUN);
  });

  test('TC-18: light theme is kept after reload', async ({ pizzaPage, page }) => {
    await pizzaPage.themeToggle.click();
    await pizzaPage.themeToggle.click();
    expect(await savedTheme(page)).toBe('light');

    await page.reload();

    await expect(htmlTheme(page)).not.toHaveAttribute('data-theme');
    await expect(pizzaPage.themeToggle).toHaveText(MOON);
  });
});
