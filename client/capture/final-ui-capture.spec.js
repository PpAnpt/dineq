import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resetAndSeed, closeTestPool } from '../../server/tests/helpers/index.js';
import { seedIds } from '../../database/seed/seedData.js';

// Captures each final screen in its UX states at 360 px and 1280 px into docs/evidence/final-ui/.
// It reads synthetic seed data from the TEST database only. Loading/error states are produced with
// routed requests, like E2E-17/19; real 403/404 behaviour is covered by the API tests.
const out = new URL('../../docs/evidence/final-ui/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(out, { recursive: true });
const password = process.env.SEED_DEMO_PASSWORD;
const sizes = { mobile: { width: 360, height: 740 }, desktop: { width: 1280, height: 800 } };
test.beforeEach(async () => { await resetAndSeed(); });
test.afterAll(closeTestPool);

async function signIn(browser, email, size) {
  const context = await browser.newContext({ viewport: size });
  const page = await context.newPage();
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByTestId('login-submit').click();
  await page.waitForURL(url => url.pathname !== '/login');
  return page;
}
const shot = (page, name, size) => page.screenshot({ path: `${out}${name}-${size}.png`, fullPage: true });
async function noOverflow(page) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide, 'no horizontal page scroll').toBe(false);
}
async function gate(page, pattern, status, body) {
  await page.route(pattern, route => (status ? route.fulfill({ status, contentType: 'application/json', body })
    : new Promise(() => {})));
}

for (const [size, viewport] of Object.entries(sizes)) {
  test(`capture ${size}`, async ({ browser }) => {
    test.setTimeout(120_000);
    // Login: default and error.
    const anon = await browser.newContext({ viewport });
    const login = await anon.newPage();
    await login.goto('/login');
    await shot(login, 'login-default', size); await noOverflow(login);
    await login.getByLabel('Email', { exact: true }).fill('customer01@dineq.test');
    await login.getByLabel('Password', { exact: true }).fill('wrong-password-for-capture');
    await login.getByTestId('login-submit').click();
    await expect(login.getByTestId('error-message')).toBeVisible();
    await shot(login, 'login-error', size);
    await anon.close();

    // Customer: queues, join, my queue (waiting, dialog, cancelled, empty, filter).
    const customer = await signIn(browser, 'customer02@dineq.test', viewport);
    await expect(customer.getByTestId('queue').first()).toBeVisible();
    await shot(customer, 'queues-success', size); await noOverflow(customer);
    await customer.goto('/my-queue');
    await expect(customer.getByTestId('empty-state')).toBeVisible();
    await shot(customer, 'my-queue-empty', size);
    await customer.goto('/queues');
    const queue = customer.locator(`[data-queue-id="${seedIds.queue}"]`);
    await queue.getByLabel(/^Party size/).fill('2');
    await queue.getByTestId('join-queue').click();
    await customer.waitForURL('**/my-queue');
    await expect(customer.getByTestId('ticket-status')).toHaveText('WAITING');
    await shot(customer, 'my-queue-success', size); await noOverflow(customer);
    await customer.getByTestId('show-events').click();
    await expect(customer.getByTestId('event').first()).toBeVisible();
    await shot(customer, 'my-queue-events', size);
    await customer.getByTestId('cancel-ticket').click();
    await shot(customer, 'my-queue-dialog', size);
    await customer.getByTestId('cancel-confirm-no').click();
    await customer.getByLabel('Status').selectOption('COMPLETED');
    await customer.getByTestId('apply-filter').click();
    await expect(customer.getByTestId('empty-state')).toBeVisible();
    await shot(customer, 'my-queue-filter-empty', size);
    const errored = await customer.context().newPage();
    await gate(errored, '**/api/me/entries*', 500, JSON.stringify({ error: { code: 'INTERNAL', message: 'Simulated failure for capture' } }));
    await errored.goto('/my-queue');
    await expect(errored.getByTestId('error-message')).toBeVisible();
    await shot(errored, 'my-queue-error', size);
    const loading = await customer.context().newPage();
    await gate(loading, '**/api/me/entries*', 0);
    await loading.goto('/my-queue');
    await expect(loading.getByTestId('loading')).toBeVisible();
    await shot(loading, 'my-queue-loading', size);

    // Host: queue with waiting/called, tables, history, summary.
    const host = await signIn(browser, 'host1@dineq.test', viewport);
    await host.goto(`/host/queues/${seedIds.queue}`);
    await expect(host.getByTestId('waiting-list')).toBeVisible();
    await shot(host, 'host-queue-waiting', size); await noOverflow(host);
    await host.getByTestId('call-next').click();
    await expect(host.getByTestId('host-notice')).toContainText('CALLED');
    await shot(host, 'host-queue-called-success', size); await noOverflow(host);
    await host.getByTestId('no-show-ticket').click();
    await shot(host, 'host-queue-dialog', size);
    await host.getByTestId('no-show-confirm-no').click();
    await host.goto(`/host/queues/${seedIds.queue}/history`);
    await expect(host.getByTestId('ticket').first()).toBeVisible();
    await shot(host, 'history-success', size); await noOverflow(host);
    await host.getByLabel('Status').selectOption('NO_SHOW');
    await host.getByTestId('apply-filter').click();
    await expect(host.getByTestId('empty-state')).toBeVisible();
    await shot(host, 'history-empty', size);
    await host.goto(`/host/queues/${seedIds.queue}/summary`);
    await expect(host.getByTestId('summary-totals')).toBeVisible();
    await shot(host, 'summary-success', size); await noOverflow(host);
    const hostErr = await host.context().newPage();
    await gate(hostErr, '**/api/queues/*/summary*', 403, JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Simulated 403 for capture' } }));
    await hostErr.goto(`/host/queues/${seedIds.queue}/summary`);
    await expect(hostErr.getByTestId('error-message')).toBeVisible();
    await shot(hostErr, 'summary-error', size);
    const hostLoad = await host.context().newPage();
    await gate(hostLoad, '**/api/queues/*/summary*', 0);
    await hostLoad.goto(`/host/queues/${seedIds.queue}/summary`);
    await expect(hostLoad.getByTestId('summary-loading')).toBeVisible();
    await shot(hostLoad, 'summary-loading', size);
  });
}
