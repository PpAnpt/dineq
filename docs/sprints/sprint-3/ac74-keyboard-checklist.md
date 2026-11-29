# AC-74 / TEST-74 (NFR-07): manual keyboard checklist

> **Status:** Draft v0.1 (2026-11-29) · F-09 hardening · **NOT EXECUTED**. This file is the checklist that the contract (`F-09-hardening.md`, AC-74) asks for. Every result cell is empty until a person runs it; nothing here claims a result. It is a manual test: label it manual wherever it is quoted.

## How to run it (about 30 minutes, local, synthetic data)

Use the local application with the demo seed, not the shared deployed service: the Host steps change queue data.

1. Start PostgreSQL and the app as in the README (for example `npm run db:migrate`, `npm run db:seed`, `npm run build:client`, then `npm run start` with `NODE_ENV=production`), or the Docker Compose steps in `docs/labs/lab-05/deployment.md`.
2. Open the app in one browser profile. Use **only the keyboard** (Tab, Shift+Tab, Enter, Space, Arrow keys, Escape); do not touch the mouse or touchpad during a step. Sign in as `customer01@dineq.test` for the Customer rows and as `host1@dineq.test` for the Host rows (password from the private handoff or your local `.env`; never write it here).
3. For each row below, do the steps, then record PASS or FAIL and a short note. A row passes only if every part of the expected result is true.
4. Record the environment once in the header table. Do not edit a result after the fact; add a new dated line instead.

| Item | Value |
| :-- | :-- |
| Tester and role | |
| Date and time (Asia/Bangkok) | |
| Browser and version | |
| Operating system | |
| Commit or revision tested | |
| Screen reader used | none (not part of AC-74) |

## Customer rows

| # | Flow | Keyboard steps | Expected | Result | Note |
| :-- | :-- | :-- | :-- | :-- | :-- |
| K-01 | Sign in | Tab to the e-mail field, type, Tab, type the password, press Enter | Signed in without the mouse; the next page shows the focus ring on the first control or the page heading | | |
| K-02 | Focus is visible | Press Tab through the whole Queues page | Every focused control shows a visible focus indicator; the order follows the visual order | | |
| K-03 | Join | Tab to the party size field, type a size within the limit, press Enter | A ticket is created; the page moves to My queue and the new ticket is announced in the text | | |
| K-04 | Join rejection | Type a size above the limit and press Enter | The form does not submit and the browser or page message names the limit; focus stays on the field | | |
| K-05 | My queue filter | Tab to Status, choose a value with the Arrow keys, Tab to Apply filter, press Enter; then Clear filter | The list changes to the chosen status, then returns to all tickets; focus is visible on each control | | |
| K-06 | Cancel with the dialog | Tab to Cancel queue, press Enter; in the dialog check where focus is; press Escape | The confirmation dialog opens with focus inside it (on Keep my place); Escape closes it and focus returns to Cancel queue; the ticket is still WAITING | | |
| K-07 | Cancel confirmed | Open the dialog again, Tab to Yes, cancel my queue, press Enter | The ticket becomes CANCELLED and the result is shown in the text | | |
| K-08 | Sign out | Tab to Logout, press Enter | Back to the sign-in page | | |

## Host rows (Customer 02 joins first so there is something to call)

| # | Flow | Keyboard steps | Expected | Result | Note |
| :-- | :-- | :-- | :-- | :-- | :-- |
| K-09 | Host sign in and list | Sign in as the Host with the keyboard; Tab through the waiting list | The waiting list is reachable; focus is visible on every button | | |
| K-10 | Call Next | Tab to Call Next, press Enter | The oldest WAITING ticket becomes CALLED and the result is shown in the text | | |
| K-11 | Complete | Tab to Complete for that ticket, press Enter | The ticket becomes COMPLETED | | |
| K-12 | Close queue with the dialog | Tab to Close queue, press Enter; press Escape; open it again and confirm with Enter | Escape closes the dialog and focus returns to the trigger; confirming closes the queue and shows CLOSED | | |
| K-13 | Reopen | Tab to Open queue, press Enter | The queue shows OPEN | | |

## Out of scope for AC-74

The No-show, Seat and Release dialogs of F-05 have their own keyboard handling (Escape, focus trap) that is tested in the automated Playwright journeys (E2E-10, E2E-11); they are not part of this checklist and a full manual audit of them is not claimed.

## Revision History

| Version | Date | Change |
| :---- | :---- | :---- |
| v0.1 | 2026-11-29 | Create the checklist; no result recorded; AC-74 stays PLANNED until a person fills it in |
