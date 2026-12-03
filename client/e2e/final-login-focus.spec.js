import { test, expect } from '@playwright/test';
import { resetAndSeed, closeTestPool } from '../../server/tests/helpers/index.js';

// AC-74 / K-01 (manual audit finding): after a keyboard sign-in the next page must show a visible
// focus indicator on the page heading, not leave focus on <body>. Real API and TEST database.
const password = process.env.SEED_DEMO_PASSWORD;
test.beforeEach(async () => { await resetAndSeed(); });
test.afterAll(async () => { await closeTestPool(); });

async function keyboardSignIn(page, email) {
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).focus();
  await page.keyboard.type(email);
  await page.keyboard.press('Tab');
  await page.keyboard.type(password);
  await page.keyboard.press('Enter');
  await page.waitForURL(url => url.pathname !== '/login');
}
async function focused(page) {
  await expect(page.locator('h1').first()).toBeVisible();
  return page.evaluate(() => ({ tag: document.activeElement.tagName,
    text: document.activeElement.textContent, visible: document.activeElement.matches(':focus-visible') }));
}

for (const [role, email, heading] of [
  ['Customer', 'customer01@dineq.test', 'Restaurant queues'],
  ['Host', 'host1@dineq.test', 'Host queue'],
]) {
  test(`E2E-20 / AC-74 K-01: ${role} keyboard sign-in moves focus to the page heading with a visible indicator`, async ({ page }) => {
    await keyboardSignIn(page, email);
    await expect(page.locator('h1').first()).toHaveText(heading);
    await expect.poll(async () => (await focused(page)).tag).toBe('H1');
    const state = await focused(page);
    expect(state.text).toBe(heading);
    expect(state.visible).toBe(true);
  });
}

test('E2E-20 / AC-74 K-01: a plain page load without signing in leaves focus alone', async ({ page }) => {
  await keyboardSignIn(page, 'customer01@dineq.test');
  // The one-time hint is consumed on the landing page; wait for that before loading another page.
  await expect.poll(async () => (await focused(page)).tag).toBe('H1');
  await page.goto('/my-queue');
  await expect(page.locator('h1').first()).toHaveText('My queue');
  expect((await focused(page)).tag).toBe('BODY');
});
