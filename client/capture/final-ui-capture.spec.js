import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resetAndSeed, closeTestPool } from '../../server/tests/helpers/index.js';
import { seedIds } from '../../database/seed/seedData.js';

// Captures each final screen in its UX states at 360 px and 1280 px into docs/evidence/final-ui/.
// It reads synthetic seed data from the TEST database only. Loading/error states are produced with
// routed requests, like E2E-17/19; real 403/404 behaviour is covered by the API tests.
const out = fileURLToPath(new URL('../../docs/evidence/final-ui/', import.meta.url));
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
const shot = (page, name, size) => page.screenshot({ path: join(out, `${name}-${size}.png`), fullPage: true });
async function tablesReady(page) {
  await expect(page.getByTestId('tables-loading')).toHaveCount(0);
  await expect(page.getByTestId('service-table').first()).toBeVisible();
}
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
    await tablesReady(host);
    await shot(host, 'host-queue-waiting', size); await noOverflow(host);
    await host.getByTestId('call-next').click();
    await expect(host.getByTestId('host-notice')).toContainText('CALLED');
    await tablesReady(host);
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

// Cells left open by the first capture set: Queues, Host queue and Host history states.
const fail = JSON.stringify({ error: { code: 'INTERNAL', message: 'Simulated failure for capture' } });
for (const [size, viewport] of Object.entries(sizes)) {
  test(`capture remaining states ${size}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const customer = await signIn(browser, 'customer02@dineq.test', viewport);
    const empty = await customer.context().newPage();
    await empty.route('**/api/queues', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"data":[]}' }));
    await empty.goto('/queues');
    await expect(empty.getByTestId('empty-state')).toBeVisible();
    await shot(empty, 'queues-empty', size);
    const err = await customer.context().newPage();
    await gate(err, '**/api/queues', 500, fail);
    await err.goto('/queues');
    await expect(err.getByTestId('error-message')).toBeVisible();
    await shot(err, 'queues-error', size);
    const load = await customer.context().newPage();
    await gate(load, '**/api/queues', 0);
    await load.goto('/queues');
    await expect(load.getByTestId('loading')).toBeVisible();
    await shot(load, 'queues-loading', size);

    const host = await signIn(browser, 'host1@dineq.test', viewport);
    await host.goto(`/host/queues/${seedIds.queue}`);
    await expect(host.getByTestId('empty-state')).toBeVisible();
    await tablesReady(host);
    await shot(host, 'host-queue-empty', size); await noOverflow(host);
    const hErr = await host.context().newPage();
    await gate(hErr, '**/api/queues/*/entries', 500, fail);
    await hErr.goto(`/host/queues/${seedIds.queue}`);
    await expect(hErr.getByTestId('error-message').first()).toBeVisible();
    await shot(hErr, 'host-queue-error', size);
    const hLoad = await host.context().newPage();
    await gate(hLoad, '**/api/queues/*/entries', 0);
    await hLoad.goto(`/host/queues/${seedIds.queue}`);
    await expect(hLoad.getByTestId('loading').first()).toBeVisible();
    await shot(hLoad, 'host-queue-loading', size);

    const hisErr = await host.context().newPage();
    await gate(hisErr, '**/api/queues/*/history*', 500, fail);
    await hisErr.goto(`/host/queues/${seedIds.queue}/history`);
    await expect(hisErr.getByTestId('error-message')).toBeVisible();
    await shot(hisErr, 'history-error', size);
    const hisLoad = await host.context().newPage();
    await gate(hisLoad, '**/api/queues/*/history*', 0);
    await hisLoad.goto(`/host/queues/${seedIds.queue}/history`);
    await expect(hisLoad.getByTestId('loading')).toBeVisible();
    await shot(hisLoad, 'history-loading', size);
    const hisEmpty = await host.context().newPage();
    await hisEmpty.goto(`/host/queues/${seedIds.queue}/history`);
    await expect(hisEmpty.getByTestId('empty-state')).toBeVisible();
    await shot(hisEmpty, 'history-empty-queue', size);
    const sumEmpty = await host.context().newPage();
    await sumEmpty.goto(`/host/queues/${seedIds.queue}/summary`);
    await expect(sumEmpty.getByTestId('summary-empty')).toBeVisible();
    await expect(sumEmpty.getByTestId('summary-joined')).toHaveText('0');
    await shot(sumEmpty, 'summary-empty', size); await noOverflow(sumEmpty);
  });
}
