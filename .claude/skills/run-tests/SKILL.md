---
name: run-tests
description: Run Awesome Pizza Playwright tests chosen in plain words, by test case ID (TC-xx), priority (critical/high/medium/low), feature area (cart, menu, auth, API…) or defect ID (D-xx), and summarize the result. Use when the user asks to run, rerun or check tests.
---

# Run tests

Turn the request into one `npx playwright test` command, run it from the repo root, and summarize.

## 1. Choose what to run

| The user says                          | Add to the command                                    |
|----------------------------------------|-------------------------------------------------------|
| a test case: "TC-12", "TC 7"           | `-g "TC-12"` (always two digits: `TC-07`)             |
| several: "TC-12 and TC-14"             | `-g "TC-12\|TC-14"`                                   |
| a priority: "critical", "high"         | `--grep "@critical"`                                  |
| a feature area                         | the spec file, from the table below                   |
| a defect: "D-01"                       | look up its TC in **Known Issues** in `awesome-pizza-test-plan.md`, then `-g "TC-xx"` |
| "all", "everything", nothing specific  | nothing                                               |

| Area                                 | Spec file                       |
|--------------------------------------|---------------------------------|
| menu                                 | `tests/menu.spec.ts`            |
| cart                                 | `tests/cart.spec.ts`            |
| placing orders, Place Order button   | `tests/order-placement.spec.ts` |
| order lookup                         | `tests/order-lookup.spec.ts`    |
| order status                         | `tests/order-status.spec.ts`    |
| notifications, toasts                | `tests/notifications.spec.ts`   |
| theme                                | `tests/theme.spec.ts`           |
| login, auth, protected page          | `tests/auth.spec.ts`            |
| security, XSS                        | `tests/security.spec.ts`        |
| API                                  | `tests/api.spec.ts`             |

If the File Plan in `awesome-pizza-test-plan.md` has changed, it wins over this table.

## 2. Choose browsers

- Default: all three browsers (no `--project`).
- If the user says "quick", "fast" or names a browser: `--project=chromium` (or `firefox` / `webkit`).

## 3. Run

```powershell
npx playwright test <filters> --reporter=list
```

The app server starts by itself (`webServer` in `playwright.config.ts`). Allow up to 5 minutes for a full run.

## 4. Summarize

Report in a few lines:

- The command you ran.
- Totals: passed, failed, flaky, skipped.
- **Expected failures** (`x` in the list, tests with `test.fail` for a known defect D-xx) count as passed. Mention them only as "N known defects still present".
- For each real failure (`✘`): the test title, the browser, and the first line of the error. Don't fix anything unless asked.
- If any test **unexpectedly passed**, a known defect may be fixed: say which TC and D-xx, and suggest the `defect-fixed` skill.
- If failures mention seeded orders `order-001` … `order-003` having the wrong status, the server's in-memory data was changed by an earlier run: suggest restarting the app server.

To see details afterwards: `npx playwright show-report`.
