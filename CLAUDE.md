# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A Playwright Test (TypeScript) suite for the **Awesome Pizza** web app. The app under test is **not** in this repo: it lives in a sibling folder, `../awesome-pizza/awesome-pizza` (Express + static UI; source in `api/server.ts`, `api/database.ts`, `ui/*.js`). Read that source when you need to know exact UI text, selectors or API behavior.

`awesome-pizza-test-plan.md` is the source of truth for test cases (TC-01 … TC-27), their priorities, and the **Known Issues** list (D-01 … D-06). Test titles start with the TC ID and carry a priority tag (`@critical`, `@high`, …) that matches the plan's priority table. When you add tests, follow the plan's **File Plan** section for which spec file each TC belongs in.

## Commands

```powershell
npx playwright test                                  # all specs, chromium + firefox + webkit
npx playwright test --project=chromium               # one browser (fastest while developing)
npx playwright test tests/cart.spec.ts               # one file
npx playwright test -g "TC-10"                       # by test case ID
npx playwright test --grep "@critical"               # by priority tag
npx playwright test --ui                             # interactive UI mode
npx playwright show-report                           # open the last HTML report
```

There is no build, lint or type-check step: there's no `tsconfig.json`, and `typescript` isn't installed. Playwright compiles the TypeScript itself without checking types, so type errors only show up in the editor.

The app is started automatically: `webServer` in `playwright.config.ts` runs `npm start` in `../awesome-pizza/awesome-pizza` and reuses a server already running on port 3000. To start it by hand: `cd ../awesome-pizza/awesome-pizza; npm install; npm start`.

## Architecture

- **`tests/fixtures.ts`**: extends `test` with `pizzaPage` (a `PizzaPage` already opened at `/` and waiting until the 5 menu items have rendered) and `loginPage` (not opened). Spec files import `test`/`expect` from `./fixtures`, not from `@playwright/test`.
- **`tests/pages/PizzaPage.ts`**: one Page Object for the whole single-page storefront (menu, cart, order form, lookup, status buttons, toast). Higher-level helpers: `placeOrder(name, {pizza: qty})` returns the new order ID, plus `lookUpOrder(id, {useEnter})`, `orderInfoValue(label)` and `expectStatus(status)`. `PizzaName` and `OrderStatus` are typed unions, so pizza names are checked when the tests are compiled.
- **`tests/pages/LoginPage.ts`**: covers both `/login.html` and `/protected.html`.
- Locators use roles and labels (`getByRole`, `getByLabel`). Fall back to CSS ids or classes from the app's HTML only where nothing has an accessible name (for example `#order-details`, `.quantity-display`, `#notification`).

## Things that matter when writing tests

- **The server keeps shared state in memory and never resets it between tests.** Tests run in parallel across 3 browsers against one server. The seeded orders (`order-001` RECEIVED, `order-002` DELIVERING, `order-003` DELIVERED) may only be **read**. Any test that changes an order's status must first create its own order (`pizzaPage.placeOrder(...)`). Restarting the server restores the seed data.
- **Known defects are tested with `test.fail(true, 'Known defect D-xx: …')`**, so the suite stays green while the bug exists (see `tests/security.spec.ts`, TC-25 / D-01). Expected failures show as `x` in list output but count as passed. When a bug is fixed, Playwright reports the test as "unexpectedly passed": remove the `test.fail` line then, and update the plan's Known Issues table.
- Toasts (`#notification`) disappear after 3 seconds and each new message overwrites the previous one, so assert on a toast right after the action that triggers it.
- Demo login credentials: `user` / `pass`. The auth token is stored in `localStorage.auth_token`, and the theme in `localStorage.theme`.

## CI

`.github/workflows/playwright.yml` also checks out the app (`alexhddev/awesome-pizza`, branch `auth-section`, which matches the local copy and includes the login pages) into `awesome-pizza-app/`, and sets `APP_DIR` so `webServer` starts it from there. Locally `APP_DIR` is unset and the sibling folder is used.
