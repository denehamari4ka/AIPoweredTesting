# Awesome Pizza - Testing Plan

## Application Overview

**Awesome Pizza** is a pizza ordering web app at `http://localhost:3000/`. It allows customers to browse a daily menu, build a cart, place orders, and track and manage order status. It also has a staff login (`/login.html`) that gives access to a protected staff page (`/protected.html`).

---

## Application Features

### 1. Menu Section
- Fetches 5 pizza items from `GET /api/daily-menu` on page load: Margherita Pizza, Pepperoni Pizza, Quattro Stagioni, Vegetarian Delight, BBQ Chicken Pizza
- Displays each item with an image, name, description, and quantity controls (+/− buttons)
- The quantity shown on each item stays in sync with the cart
- A placeholder image is shown if a pizza image fails to load
- If the menu fails to load, an error notification "Error loading menu" is shown

### 2. Cart & Order Placement
- Add items with the `+` button; reduce or remove them with the `−` button (quantity never goes below 0)
- The cart shows each item's name, its quantity, and a Remove button
- The total item count is shown in the cart summary
- Customer name input (required; a name made only of spaces counts as empty)
- The **Place Order** button is disabled until the name is filled AND the cart has at least one item
- On success: the cart clears, the name clears, a success notification is shown, the new order ID is filled into the lookup field, and the order details are displayed

### 3. Order Management
- Order ID text input with a **Look Up Order** button (pressing Enter also works)
- Displays order details: ID, customer name, status badge, and the list of items with quantities
- Action buttons depend on the order status:
  - `RECEIVED` → "Mark as Delivering" or "Cancel Order"
  - `DELIVERING` → "Mark as Delivered"
  - `DELIVERED` / `CANCELED` → no further actions
- These orders exist every time the server starts:
  - `order-001`: John Doe, `RECEIVED`
  - `order-002`: Jane Smith, `DELIVERING`
  - `order-003`: Mike Johnson, `DELIVERED`

### 4. Theme Toggle
- A moon/sun button in the header switches between the light and dark themes
- The choice is saved in `localStorage` (`theme`) and shared by all pages

### 5. Notifications
- Toast messages appear for success and error events
- They disappear automatically after about 3 seconds

### 6. Staff Login & Protected Area
- The "🔒 Login" link in the header opens `/login.html`
- Demo credentials: `user` / `pass`
- Wrong credentials show "Invalid username or password"
- On success, the token is saved in `localStorage` (`auth_token`) and the browser goes to `/protected.html`, which shows 4 staff cards
- Without a token, the protected page shows a "please log in" message instead of the data
- Logout removes the token and goes back to the login page

---

## API Endpoints

| Method | Endpoint              | Description                                   |
|--------|-----------------------|-----------------------------------------------|
| GET    | `/api/daily-menu`     | Returns the list of pizza items               |
| POST   | `/api/orders`         | Creates a new order                           |
| GET    | `/api/orders/:id`     | Retrieves an order by ID                      |
| PUT    | `/api/orders/:id`     | Updates an order (status, sender or contents) |
| POST   | `/api/login`          | Checks the credentials and returns a token    |
| GET    | `/api/protected`      | Returns staff data (requires a Bearer token)  |
| GET    | `/api/admin`          | Admin check based on the token's role         |

### Order Status Flow
```
RECEIVED → DELIVERING → DELIVERED
RECEIVED → CANCELED
```

---

## Test Plan

### TC-01: Menu Loading
- **Scenario**: Page loads and the menu is filled in from the API
- **Steps**: Open the homepage
- **Expected**: 5 pizza items are shown, each with a name, description, image, and quantity controls
- **Also verify**: The quantity starts at 0 for every item; the page title is "Awesome Pizza - Order Online"

---

### TC-02: Adding Items to Cart
- **Scenario**: User increases a pizza's quantity
- **Steps**: Click `+` on "Margherita Pizza"
- **Expected**: The menu item shows quantity 1; the cart shows "Margherita Pizza", "Quantity: 1"; total items = 1

---

### TC-03: Reducing Item Quantity to Zero Removes from Cart
- **Scenario**: Decrease an item that is at quantity 1
- **Steps**: Add 1 Margherita, then click `−`
- **Expected**: The item is removed from the cart; the cart shows "Your cart is empty"; total items = 0
- **Also verify**: Clicking `−` again keeps the quantity at 0 (it never goes negative)

---

### TC-04: Remove Button in Cart
- **Scenario**: User removes an item directly from the cart
- **Steps**: Add 2 different items, then click "Remove" next to one of them in the cart
- **Expected**: Only that item is removed; its quantity on the menu resets to 0; the total is recalculated

---

### TC-05: Place Order Button State — Disabled
- **Scenario**: The button is disabled when the cart or the name is missing
- **Steps**:
  1. Load the page with an empty cart → button disabled
  2. Fill in only the name → button still disabled
  3. Add only an item (no name) → button still disabled
  4. Add an item and enter a name made only of spaces → button still disabled
- **Expected**: The button is disabled in all four cases

---

### TC-06: Place Order Button State — Enabled
- **Scenario**: The button is enabled when there is both a name and at least one item
- **Steps**: Enter a name AND add at least one item
- **Expected**: The "Place Order" button becomes enabled
- **Also verify**: Clearing the name, or removing the last item, disables it again

---

### TC-07: Successful Order Placement
- **Scenario**: Complete the main order flow
- **Steps**: Enter the name "Alice", add 2× Pepperoni Pizza, click Place Order
- **Expected**:
  - Success notification: "Order placed successfully! Order ID: order-..."
  - The cart clears, the name field clears, and the button is disabled
  - The order lookup field is filled with the new order ID and the order details are shown
  - The order status is `RECEIVED`

---

### TC-08: Order Placement with Multiple Items
- **Scenario**: The cart contains several different pizzas
- **Steps**: Add 1× Margherita and 2× BBQ Chicken, then place the order
- **Expected**: The API receives both items; the order details show both items with the correct quantities

---

### TC-09: Order Lookup — Valid ID
- **Scenario**: Look up an existing order by its ID
- **Steps**: Enter `order-001` in the lookup field and click "Look Up Order"
- **Expected**: The "Order found" notification appears; the details show ID `order-001`, customer "John Doe", status `RECEIVED`, Margherita Pizza ×2 and Pepperoni Pizza ×1

---

### TC-10: Order Lookup — Invalid ID
- **Scenario**: Look up an order that doesn't exist
- **Steps**: Enter "nonexistent-id" and click "Look Up Order"
- **Expected**: Error notification "Order not found: Order with ID 'nonexistent-id' not found"; the order details panel is hidden
- **Also verify**: Clicking with an empty field shows "Please enter an order ID"

---

### TC-11: Order Lookup via Enter Key
- **Scenario**: Pressing Enter in the ID field starts the lookup
- **Steps**: Type `order-002` and press Enter
- **Expected**: Same result as clicking "Look Up Order": the details for Jane Smith with status `DELIVERING`

---

### TC-12: Order Status Transition — RECEIVED to DELIVERING
- **Scenario**: Staff marks an order as delivering
- **Steps**: Place a new order (status `RECEIVED`); click "Mark as Delivering"
- **Expected**: The status badge changes to `DELIVERING`; the "Mark as Delivered" button appears; the "Cancel Order" and "Mark as Delivering" buttons disappear

---

### TC-13: Order Status Transition — DELIVERING to DELIVERED
- **Scenario**: Staff marks a delivering order as delivered
- **Steps**: Using the order from TC-12 (status `DELIVERING`), click "Mark as Delivered"
- **Expected**: The status badge changes to `DELIVERED`; no action buttons are shown
- **Also verify**: Looking the order up again still shows `DELIVERED`

---

### TC-14: Order Status Transition — RECEIVED to CANCELED
- **Scenario**: Staff cancels a received order
- **Steps**: Place a new order; click "Cancel Order"
- **Expected**: The status badge changes to `CANCELED`; no action buttons are shown

---

### TC-15: Notification Auto-Dismiss
- **Scenario**: Notifications disappear automatically
- **Steps**: Trigger a success notification (place an order) and an error notification (look up an invalid ID)
- **Expected**: The notification appears immediately with the matching style (`success` / `error`), then disappears after about 3 seconds

---

### TC-16: Theme Toggle — Light to Dark
- **Scenario**: User switches to dark mode
- **Steps**: Click the moon button in the header
- **Expected**: `data-theme="dark"` is set on `<html>`; the button icon changes to ☀️

---

### TC-17: Theme Toggle — Dark to Light
- **Scenario**: User switches back to light mode
- **Steps**: With dark mode on, click the sun button
- **Expected**: The `data-theme` attribute is removed; the button icon changes to 🌙

---

### TC-18: Theme Persistence Across Page Reloads
- **Scenario**: The theme choice is saved in `localStorage`
- **Steps**: Switch to dark mode, then reload the page
- **Expected**: Dark mode is still on after the reload

---

### TC-19: API — Create Order Input Validation
- **Scenario**: The API rejects badly formed order requests
- **Steps**: POST `/api/orders` with a missing `sender`, empty `contents`, an item without a name, or a quantity of 0 or less
- **Expected**: Status `400` with `success: false` and a message that explains the problem

---

### TC-20: API — Invalid Status Update
- **Scenario**: The API rejects unknown status values
- **Steps**: PUT `/api/orders/:id` with `{"status": "UNKNOWN"}`
- **Expected**: Status `400`, `success: false`, and a message listing the valid statuses
- **Also verify**: PUT to an ID that doesn't exist returns `404`

---

### TC-21: Staff Login — Valid Credentials
- **Scenario**: A staff member logs in
- **Steps**: Click "🔒 Login" on the homepage; enter `user` / `pass`; click Login
- **Expected**: The browser goes to `/protected.html`; the Logout button and 4 cards (Secret Recipes, Staff Discount, VIP Code, Delivery Note) are shown
- **Also verify**: Pressing Enter in the password field also logs in

---

### TC-22: Staff Login — Invalid Credentials
- **Scenario**: Login with the wrong username or password
- **Steps**: Enter `user` / `wrong`; click Login
- **Expected**: "Invalid username or password" is shown; the browser stays on the login page; no token is saved

---

### TC-23: Protected Page Access & Logout
- **Scenario**: Only logged-in users see the staff data
- **Steps**:
  1. Open `/protected.html` without logging in
  2. Log in, then click Logout
- **Expected**:
  1. The "only visible to logged-in users" message is shown, with no staff data and no Logout button
  2. The token is removed and the browser returns to `/login.html`

---

### TC-24: API — Authentication
- **Scenario**: The API protects the staff data
- **Steps**: Call `POST /api/login` with valid and with invalid credentials; call `GET /api/protected` with no token, with a wrong token, and with a valid token
- **Expected**: Valid login → `200` with a token; invalid login → `401`; protected data without a valid token → `401`; with a valid token → `200`

---

### TC-25: Security — Script in Customer Name (XSS)
- **Scenario**: HTML typed into a field must not run as code
- **Steps**: Place an order with the name `<img src=x onerror="window.__xss=1">Bob`, then look the order up
- **Expected**: The name is shown as plain text and `window.__xss` is not set
- **Note**: ❌ This currently fails, because the script runs (see Known Issues)

---

### TC-26: Double-Click on Place Order
- **Scenario**: A quick double-click must not create two orders
- **Steps**: Fill in the order and double-click "Place Order"
- **Expected**: Only one `POST /api/orders` request is sent and one order is created
- **Note**: ❌ This currently fails, because two orders are created (see Known Issues)

---

### TC-27: Menu Fails to Load
- **Scenario**: The menu API is unavailable
- **Steps**: Make `/api/daily-menu` fail with `page.route()`, then open the homepage
- **Expected**: The error notification "Error loading menu" is shown; the rest of the page still works

---

## Known Issues

These were found while exploring the live site on 2026-12-14. Tests for them are expected to fail until they are fixed.

| ID   | Severity | Issue                                                                                            | Test  |
|------|----------|--------------------------------------------------------------------------------------------------|-------|
| D-01 | High     | Stored XSS: the customer name is put into the page as raw HTML, so a script typed as a name runs | TC-25 |
| D-02 | Medium   | Double-clicking "Place Order" creates two orders                                                 | TC-26 |
| D-03 | Medium   | The API accepts pizzas that aren't on the menu and fractional quantities (for example 1.5)       | —     |
| D-04 | Medium   | The API allows any status change, for example `DELIVERED` → `RECEIVED`                           | —     |
| D-05 | Medium   | `/api/admin` accepts a self-made token: anyone can base64-encode `{"role":"admin"}`              | —     |
| D-06 | Low      | The theme toggle does nothing on `/protected.html` when the user is logged out                   | —     |

---

## Test Priorities

| Priority | Test Cases                                          |
|----------|-----------------------------------------------------|
| Critical | TC-07, TC-09, TC-12, TC-13, TC-14, TC-21, TC-25     |
| High     | TC-01, TC-02, TC-05, TC-06, TC-10, TC-22, TC-23     |
| Medium   | TC-03, TC-04, TC-08, TC-11, TC-15, TC-24, TC-26     |
| Low      | TC-16, TC-17, TC-18, TC-19, TC-20, TC-27            |

---

## File Plan

```
tests/
├── pages/
│   ├── PizzaPage.ts          # Page Object Model: locators and actions for the main page
│   └── LoginPage.ts          # Page Object Model: login and protected pages
│
├── menu.spec.ts              # TC-01, TC-27: menu loading, item display, load failure
├── cart.spec.ts              # TC-02, TC-03, TC-04: adding, reducing, removing items
├── order-placement.spec.ts   # TC-05 to TC-08, TC-26: button state, main flow, several items, double-click
├── order-lookup.spec.ts      # TC-09, TC-10, TC-11: valid and invalid lookup, Enter key
├── order-status.spec.ts      # TC-12, TC-13, TC-14: RECEIVED→DELIVERING→DELIVERED, CANCELED
├── notifications.spec.ts     # TC-15: disappears automatically, success and error styles
├── theme.spec.ts             # TC-16, TC-17, TC-18: toggle, kept after reload
├── auth.spec.ts              # TC-21, TC-22, TC-23: login, invalid login, protected page, logout
├── security.spec.ts          # TC-25: XSS in the customer name
└── api.spec.ts               # TC-19, TC-20, TC-24: direct API checks (no UI)
```

**Notes:**
- `pages/PizzaPage.ts`: one Page Object for the whole main page (it is a single page), so the locators aren't repeated across spec files
- `api.spec.ts`: uses Playwright's `request` fixture directly, with no browser needed
- Each spec file covers one feature area, so you can run just that area (for example `npx playwright test cart`)
- Tests that change an order's status should create their own order first and should not change the seeded orders `order-001` to `order-003`. The server keeps its data in memory between tests, so a change made by one test would affect the others.
- Set `baseURL: 'http://localhost:3000'` in `playwright.config.ts` so tests can call `page.goto('/')`
- `example.spec.ts` can be deleted: it opens playwright.dev and isn't relevant to this project
