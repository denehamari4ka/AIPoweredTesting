import { test, expect } from './fixtures';

import type { APIRequestContext } from '@playwright/test';

// Direct API tests: they use the `request` fixture only, so no browser is opened.
// The request fixture uses baseURL from playwright.config.ts.

/** Creates a fresh order so tests never change the seeded orders. */
async function createOrder(request: APIRequestContext): Promise<string> {
  const response = await request.post('/api/orders', {
    data: { sender: 'API Tester', contents: [{ name: 'Margherita Pizza', quantity: 1 }] },
  });
  expect(response.status()).toBe(201);
  return (await response.json()).data.id;
}

test.describe('TC-19: API rejects invalid orders @low', () => {
  const validItem = { name: 'Margherita Pizza', quantity: 1 };

  const cases: { title: string; data: unknown; message: RegExp }[] = [
    { title: 'missing sender', data: { contents: [validItem] }, message: /sender is required/ },
    { title: 'empty sender', data: { sender: '', contents: [validItem] }, message: /sender is required/ },
    { title: 'sender made of spaces', data: { sender: '   ', contents: [validItem] }, message: /sender is required/ },
    { title: 'sender that is not a string', data: { sender: 123, contents: [validItem] }, message: /sender is required/ },
    { title: 'missing contents', data: { sender: 'Alice' }, message: /contents are required/ },
    { title: 'empty contents', data: { sender: 'Alice', contents: [] }, message: /contents are required/ },
    { title: 'contents that is not an array', data: { sender: 'Alice', contents: 'pizza' }, message: /contents are required/ },
    { title: 'item without a name', data: { sender: 'Alice', contents: [{ quantity: 1 }] }, message: /valid name/ },
    { title: 'item with an empty name', data: { sender: 'Alice', contents: [{ name: ' ', quantity: 1 }] }, message: /valid name/ },
    { title: 'quantity 0', data: { sender: 'Alice', contents: [{ name: 'Margherita Pizza', quantity: 0 }] }, message: /valid quantity/ },
    { title: 'negative quantity', data: { sender: 'Alice', contents: [{ name: 'Margherita Pizza', quantity: -1 }] }, message: /valid quantity/ },
    { title: 'quantity as a string', data: { sender: 'Alice', contents: [{ name: 'Margherita Pizza', quantity: '2' }] }, message: /valid quantity/ },
  ];

  for (const { title, data, message } of cases) {
    test(`POST /api/orders with ${title} returns 400`, async ({ request }) => {
      const response = await request.post('/api/orders', { data });

      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.error).toBe('Bad request');
      expect(body.message).toMatch(message);
    });
  }
});

test.describe('TC-20: API rejects invalid status updates @low', () => {
  test('PUT /api/orders/:id with an unknown status returns 400', async ({ request }) => {
    const orderId = await createOrder(request);

    const response = await request.put(`/api/orders/${orderId}`, { data: { status: 'UNKNOWN' } });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Status must be one of: RECEIVED, DELIVERING, DELIVERED, CANCELED');

    // The order is unchanged
    const check = await request.get(`/api/orders/${orderId}`);
    expect((await check.json()).data.status).toBe('RECEIVED');
  });

  test('PUT /api/orders/:id for an order that does not exist returns 404', async ({ request }) => {
    const response = await request.put('/api/orders/nonexistent-id', { data: { status: 'DELIVERED' } });

    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({
      success: false,
      message: "Order with ID 'nonexistent-id' not found",
    });
  });
});

test.describe('TC-24: API authentication @medium', () => {
  test('POST /api/login with valid credentials returns a token', async ({ request }) => {
    const response = await request.post('/api/login', { data: { username: 'user', password: 'pass' } });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(typeof body.token).toBe('string');
    expect(body.token.length).toBeGreaterThan(0);
  });

  for (const [title, credentials] of [
    ['wrong password', { username: 'user', password: 'wrong' }],
    ['unknown user', { username: 'admin', password: 'pass' }],
    ['empty body', {}],
  ] as const) {
    test(`POST /api/login with ${title} returns 401`, async ({ request }) => {
      const response = await request.post('/api/login', { data: credentials });

      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.token).toBeUndefined();
    });
  }

  test('GET /api/protected without a token returns 401', async ({ request }) => {
    const response = await request.get('/api/protected');

    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ success: false, message: 'Valid token required' });
  });

  test('GET /api/protected with a wrong token returns 401', async ({ request }) => {
    const response = await request.get('/api/protected', {
      headers: { Authorization: 'Bearer not-a-real-token' },
    });

    expect(response.status()).toBe(401);
    expect((await response.json()).success).toBe(false);
  });

  test('GET /api/protected with a valid token returns the staff data', async ({ request }) => {
    const login = await request.post('/api/login', { data: { username: 'user', password: 'pass' } });
    const { token } = await login.json();

    const response = await request.get('/api/protected', {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toEqual({
      secretRecipes: expect.any(Array),
      staffDiscount: expect.any(String),
      vipCode: expect.any(String),
      deliveryNote: expect.any(String),
    });
  });
});

test.describe('TC-28: API only allows status changes in the order flow @medium', () => {
  // Allowed flow: RECEIVED → DELIVERING → DELIVERED, and RECEIVED → CANCELED.
  // `setup` is the list of allowed changes that brings a new order to the start status.
  const cases: { from: string; to: string; setup: string[] }[] = [
    { from: 'DELIVERED', to: 'RECEIVED', setup: ['DELIVERING', 'DELIVERED'] },
    { from: 'CANCELED', to: 'RECEIVED', setup: ['CANCELED'] },
    { from: 'DELIVERING', to: 'RECEIVED', setup: ['DELIVERING'] },
    { from: 'RECEIVED', to: 'DELIVERED', setup: [] },
  ];

  for (const { from, to, setup } of cases) {
    test(`PUT /api/orders/:id from ${from} to ${to} is rejected`, async ({ request }) => {
      // Known defect D-04: the API accepts any valid status, whatever the current one is.
      // test.fail() keeps the suite green while the bug exists; once it's fixed,
      // this test will be reported as "unexpectedly passed" — then remove this line.
      test.fail(true, 'Known defect D-04: the API allows any status change');

      const orderId = await createOrder(request);
      for (const status of setup) {
        const step = await request.put(`/api/orders/${orderId}`, { data: { status } });
        expect(step.status(), `setup change to ${status}`).toBe(200);
      }

      const response = await request.put(`/api/orders/${orderId}`, { data: { status: to } });

      // The plan doesn't fix an error code for this, so accept any error response
      expect(response.ok(), `${from} → ${to} should be rejected`).toBe(false);
      expect((await response.json()).success).toBe(false);

      // The order keeps its status
      const check = await request.get(`/api/orders/${orderId}`);
      expect((await check.json()).data.status).toBe(from);
    });
  }
});
