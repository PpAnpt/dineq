import { test, expect } from '@playwright/test';
import { resetAndSeed, closeTestPool, getTestPool } from '../../server/tests/helpers/index.js';
import { seedIds } from '../../database/seed/seedData.js';

// F-07b browser journeys (F-07 v0.5): TEST-58 Host queue history and TEST-59 ticket event
// disclosure. Real API and PostgreSQL TEST database, starting from a freshly seeded state.
// Seed: host1 is assigned to the main queue, host2 to no queue.
const password = process.env.SEED_DEMO_PASSWORD;
const historyPath = `/host/queues/${seedIds.queue}/history`;

test.beforeEach(async () => { await resetAndSeed(); });
test.afterAll(async () => { await closeTestPool(); });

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

async function join(page, partySize) {
  await page.getByRole('link', { name: 'Queues', exact: true }).click();
  const card = page.locator(`[data-queue-id="${seedIds.queue}"]`);
  await card.getByLabel(/^Party size \(1–\d+\)$/).fill(String(partySize));
  await card.getByTestId('join-queue').click();
  await page.waitForURL('**/my-queue');
}

test('E2E-16 / F-07b AC-58: assigned Host opens queue history, filters, sees empty and error states, clears; others are refused', async ({ browser }) => {
  // Two tickets: one CANCELLED (customer03), one WAITING (customer04).
  const c3 = await signIn(browser, 'customer03@dineq.test');
  await join(c3.page, 2);
  await c3.page.getByTestId('cancel-ticket').click();
  await c3.page.getByTestId('cancel-confirm-yes').click();
  await expect(c3.page.getByTestId('ticket-status')).toHaveText('CANCELLED');
  const c4 = await signIn(browser, 'customer04@dineq.test');
  await join(c4.page, 4);

  // The Host reaches history from the assigned Host queue page, using the keyboard.
  const host = await signIn(browser, 'host1@dineq.test');
  await expect(host.page).toHaveURL(new RegExp(`/host/queues/${seedIds.queue}$`));
  await host.page.getByTestId('open-history').focus();
  await host.page.keyboard.press('Enter');
  await host.page.waitForURL(`**${historyPath}`);
  await expect(host.page.getByRole('heading', { level: 1 })).toHaveText('Queue history');
  await expect(host.page.getByTestId('ticket')).toHaveCount(2);
  await expect(host.page.getByTestId('ticket-status')).toHaveText(['WAITING', 'CANCELLED']);
  // No Customer identity is shown.
  await expect(host.page.getByTestId('history-list')).not.toContainText('@dineq.test');

  // Status filter.
  await host.page.getByLabel('Status').selectOption('CANCELLED');
  await host.page.getByTestId('apply-filter').click();
  await expect(host.page.getByTestId('ticket')).toHaveCount(1);
  await expect(host.page.getByTestId('ticket-status')).toHaveText('CANCELLED');

  // Far-future range: a clear empty state, not an error.
  await host.page.getByLabel('Status').selectOption('');
  await host.page.getByLabel('From').fill('2099-01-01T00:00');
  await host.page.getByTestId('apply-filter').focus();
  await host.page.keyboard.press('Enter');
  await expect(host.page.getByTestId('empty-state')).toContainText('No tickets match');

  // from after to is rejected by the server and its code/message is shown.
  await host.page.getByLabel('To').fill('2098-01-01T00:00');
  await host.page.getByTestId('apply-filter').click();
  await expect(host.page.getByTestId('error-message')).toContainText('VALIDATION_ERROR');

  // Clear restores the full history.
  await host.page.getByTestId('clear-filter').click();
  await expect(host.page.getByTestId('ticket')).toHaveCount(2);

  // An unassigned Host opening the URL directly gets the backend 403, no tickets.
  const other = await signIn(browser, 'host2@dineq.test');
  await other.page.goto(historyPath);
  await expect(other.page.getByTestId('error-message')).toContainText('403 FORBIDDEN');
  await expect(other.page.getByTestId('ticket')).toHaveCount(0);

  // A Customer gets the role message for the Host-only page.
  await c4.page.goto(historyPath);
  await expect(c4.page.getByRole('heading', { level: 1 })).toHaveText('Access denied');
  await expect(c4.page.getByTestId('ticket')).toHaveCount(0);

  for (const session of [c3, c4, host, other]) await session.context.close();
});

test('E2E-17 / F-07b AC-59: owner and assigned Host open the event history disclosure with loading, empty and error states', async ({ browser }) => {
  const owner = await signIn(browser, 'customer05@dineq.test');
  await join(owner.page, 2);
  const ticketId = await owner.page.getByTestId('ticket').first().getAttribute('data-ticket-id');

  const host = await signIn(browser, 'host1@dineq.test');
  await host.page.getByTestId('call-next').click();
  await expect(host.page.getByTestId('complete-ticket')).toBeVisible();
  await host.page.getByTestId('complete-ticket').click();
  await expect(host.page.getByTestId('host-notice')).toContainText('COMPLETED');

  // Owner on My queue: keyboard-operable disclosure, collapsed by default.
  await owner.page.getByTestId('refresh-my-queue').click();
  await expect(owner.page.getByTestId('ticket-status')).toHaveText('COMPLETED');
  const toggle = owner.page.getByTestId('show-events');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.focus();
  await owner.page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const ownerEvents = owner.page.getByTestId('event');
  await expect(ownerEvents).toHaveCount(3);
  await expect(owner.page.getByTestId('event-type')).toHaveText(['JOINED', 'CALLED', 'COMPLETED']);
  await expect(owner.page.getByTestId('event-list')).not.toContainText('@dineq.test');
  await owner.page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(ownerEvents).toHaveCount(0);

  // Host on the history page sees the same sequence for the same ticket.
  await host.page.goto(historyPath);
  const hostTicket = host.page.locator(`[data-ticket-id="${ticketId}"]`);
  await hostTicket.getByTestId('show-events').click();
  await expect(hostTicket.getByTestId('event-type')).toHaveText(['JOINED', 'CALLED', 'COMPLETED']);
  await hostTicket.getByTestId('show-events').click();

  // Loading state while the request is in flight.
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await host.page.route(`**/api/entries/${ticketId}/events`, async route => { await gate; await route.continue(); });
  await hostTicket.getByTestId('show-events').click();
  await expect(hostTicket.getByTestId('events-loading')).toBeVisible();
  release();
  await expect(hostTicket.getByTestId('event')).toHaveCount(3);
  await host.page.unroute(`**/api/entries/${ticketId}/events`);
  await hostTicket.getByTestId('show-events').click();

  // Error state: the server's code/message is shown inside the disclosure.
  await host.page.route(`**/api/entries/${ticketId}/events`, route => route.fulfill({
    status: 403, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'FORBIDDEN', message: 'This operation is not permitted' } }),
  }));
  await hostTicket.getByTestId('show-events').click();
  await expect(hostTicket.getByTestId('error-message')).toContainText('403 FORBIDDEN');
  await host.page.unroute(`**/api/entries/${ticketId}/events`);
  await hostTicket.getByTestId('show-events').click();

  // Empty state: a ticket without recorded events.
  await getTestPool().query('DELETE FROM queue_events WHERE entry_id = $1', [ticketId]);
  await hostTicket.getByTestId('show-events').click();
  await expect(hostTicket.getByTestId('events-empty')).toContainText('No events recorded');

  for (const session of [owner, host]) await session.context.close();
});
