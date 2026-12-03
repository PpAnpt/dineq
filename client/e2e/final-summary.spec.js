import { test, expect } from '@playwright/test';
import { resetAndSeed, closeTestPool } from '../../server/tests/helpers/index.js';
import { seedIds } from '../../database/seed/seedData.js';

// AC-64 uses the real local TEST database/API. Routing below controls loading/error UX only;
// actual assignment/role failures are checked against the backend as well.
test.beforeEach(async () => { await resetAndSeed(); });
test.afterAll(closeTestPool);
const path = `/host/queues/${seedIds.queue}/summary`;
const password = process.env.SEED_DEMO_PASSWORD;
async function signIn(browser, email) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByTestId('login-submit').click();
  await page.waitForURL(url => url.pathname !== '/login');
  return { context, page };
}
async function join(page) {
  await page.getByRole('link', { name: 'Queues', exact: true }).click();
  const queue = page.locator(`[data-queue-id="${seedIds.queue}"]`);
  await queue.getByLabel(/^Party size/).fill('2');
  await queue.getByTestId('join-queue').click();
  await page.waitForURL('**/my-queue');
}
async function totalsMatchApi(page) {
  const response = await page.request.get(`/api/queues/${seedIds.queue}/summary`);
  expect(response.status()).toBe(200);
  const { data } = await response.json();
  for (const [key, value] of Object.entries(data.totals)) {
    await expect(page.getByTestId(`summary-${key}`)).toHaveText(String(value));
  }
}

test('E2E-18 / F-08 TEST-64 / AC-64: Host navigates by keyboard, reads six totals, applies/clears dates and sees server range errors', async ({ browser }) => {
  const cancelled = await signIn(browser, 'customer01@dineq.test');
  await join(cancelled.page);
  await cancelled.page.getByTestId('cancel-ticket').click();
  await cancelled.page.getByTestId('cancel-confirm-yes').click();
  await expect(cancelled.page.getByTestId('ticket-status')).toHaveText('CANCELLED');
  const waiting = await signIn(browser, 'customer02@dineq.test');
  await join(waiting.page);
  const host = await signIn(browser, 'host1@dineq.test');
  await host.page.getByTestId('open-summary').focus();
  await host.page.keyboard.press('Enter');
  await host.page.waitForURL(`**${path}`);
  await expect(host.page.getByRole('heading', { level: 1 })).toHaveText('Queue summary');
  await expect(host.page.getByText('Tickets joined in this period', { exact: true })).toBeVisible();
  await expect(host.page.getByText(/current status of those tickets/i)).toBeVisible();
  await totalsMatchApi(host.page);
  await expect(host.page.getByTestId('summary-joined')).toHaveText('2');
  await expect(host.page.getByTestId('summary-waiting')).toHaveText('1');
  await expect(host.page.getByTestId('summary-cancelled')).toHaveText('1');
  await expect(host.page.getByTestId('summary-totals')).not.toContainText('@dineq.test');
  await expect(host.page.getByLabel('Status', { exact: true })).toHaveCount(0);

  await host.page.getByLabel('From', { exact: true }).fill('2099-01-01T00:00');
  await host.page.getByTestId('apply-summary-filter').focus();
  await host.page.keyboard.press('Enter');
  await expect(host.page.getByTestId('summary-empty')).toBeVisible();
  for (const key of ['joined', 'waiting', 'called', 'completed', 'cancelled', 'noShow']) {
    await expect(host.page.getByTestId(`summary-${key}`)).toHaveText('0');
  }
  await host.page.getByLabel('To', { exact: true }).fill('2098-01-01T00:00');
  await host.page.getByTestId('apply-summary-filter').click();
  await expect(host.page.getByTestId('error-message')).toContainText('400 VALIDATION_ERROR');
  await expect(host.page.getByTestId('summary-totals')).toHaveCount(0);
  await host.page.getByTestId('clear-summary-filter').click();
  await expect(host.page.getByLabel('From', { exact: true })).toHaveValue('');
  await expect(host.page.getByLabel('To', { exact: true })).toHaveValue('');
  await totalsMatchApi(host.page);
  await host.page.getByTestId('back-to-host-queue').click();
  await expect(host.page).toHaveURL(new RegExp(`/host/queues/${seedIds.queue}$`));
  for (const session of [cancelled, waiting, host]) await session.context.close();
});

test('E2E-19 / F-08 TEST-64 / AC-64: zero/loading/error states and real unassigned-Host/Customer access rejection', async ({ browser }) => {
  const host = await signIn(browser, 'host1@dineq.test');
  await host.page.goto(path);
  await expect(host.page.getByRole('heading', { level: 1 })).toHaveText('Queue summary');
  await expect(host.page.getByTestId('summary-empty')).toBeVisible();
  await totalsMatchApi(host.page);
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const apiPath = `**/api/queues/${seedIds.queue}/summary`;
  await host.page.route(apiPath, async route => { await gate; await route.continue(); });
  await host.page.getByTestId('refresh-summary').click();
  await expect(host.page.getByTestId('summary-loading')).toBeVisible();
  await expect(host.page.getByTestId('summary-totals')).toHaveCount(0);
  release();
  await expect(host.page.getByTestId('summary-empty')).toBeVisible();
  await host.page.unroute(apiPath);
  await host.page.route(apiPath, route => route.fulfill({ status: 403, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'FORBIDDEN', message: 'This operation is not permitted' } }) }));
  await host.page.getByTestId('refresh-summary').click();
  await expect(host.page.getByTestId('error-message')).toContainText('403 FORBIDDEN');
  await expect(host.page.getByTestId('summary-totals')).toHaveCount(0);
  await host.page.unroute(apiPath);
  await host.page.getByTestId('refresh-summary').click();
  await expect(host.page.getByTestId('summary-empty')).toBeVisible();

  const other = await signIn(browser, 'host2@dineq.test');
  await other.page.goto(path);
  await expect(other.page.getByTestId('error-message')).toContainText('403 FORBIDDEN');
  await expect(other.page.getByTestId('summary-totals')).toHaveCount(0);
  const customer = await signIn(browser, 'customer03@dineq.test');
  await customer.page.goto(path);
  await expect(customer.page.getByRole('heading', { level: 1 })).toHaveText('Access denied');
  const forbidden = await customer.page.request.get(`/api/queues/not-a-uuid/summary?from=bad`);
  expect(forbidden.status()).toBe(403);
  expect((await forbidden.json()).error.code).toBe('FORBIDDEN');
  for (const session of [host, other, customer]) await session.context.close();
});
