# Awesome Pizza — Playwright Tests

End-to-end and API tests for the **Awesome Pizza** web app, written with [Playwright Test](https://playwright.dev) in TypeScript. The tests run in Chromium, Firefox and WebKit.

The app itself is not in this repo. Locally it's expected in a sibling folder, `../awesome-pizza/awesome-pizza`. In CI it's checked out from [alexhddev/awesome-pizza](https://github.com/alexhddev/awesome-pizza) (branch `auth-section`).

## What's covered

[awesome-pizza-test-plan.md](awesome-pizza-test-plan.md) lists every test case (TC-01 … TC-28) with its priority, plus the app's known defects (D-01 … D-06). The tests cover:

- the menu, cart and placing orders
- looking up orders and changing their status
- notifications and the light/dark theme
- staff login and the protected page
- the REST API and security (XSS)

Tests for known defects are marked with `test.fail`, so the suite stays green until the bug is fixed.

## Getting started

```powershell
npm install
npx playwright install
npx playwright test
```

Playwright starts the app for you (`npm start` in the app folder, on port 3000).

Useful commands:

```powershell
npx playwright test --project=chromium     # one browser
npx playwright test tests/cart.spec.ts     # one file
npx playwright test -g "TC-10"             # one test case
npx playwright test --grep "@critical"     # one priority
npx playwright test --ui                   # interactive mode
npx playwright show-report                 # last HTML report
```

## Project layout

```
tests/
├── fixtures.ts          # pizzaPage and loginPage fixtures
├── pages/               # Page Objects: PizzaPage, LoginPage
└── *.spec.ts            # one spec file per feature area
.github/workflows/       # CI: runs the suite on pushes and pull requests to main
.claude/skills/          # Claude Code skills for this project
.agents/skills/          # installed playwright-best-practices skill
```

## Notes

- The app keeps its data in memory and doesn't reset it between tests. Tests may only read the seeded orders `order-001` … `order-003`; a test that changes an order creates its own first. Restart the app to restore the seed data.
- Demo login: `user` / `pass`.
