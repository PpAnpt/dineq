# AC-74 / TEST-74 (NFR-07): manual keyboard checklist

> **Status:** v0.7 (2026-12-03) · F-09 hardening · **EXECUTED manually and locally; K-02..K-13 PASS in the first run, K-01 FAILED three times and PASSED on retest 4 after two fixes (see the run log)**. The browser name/version was never reported, so the environment table is incomplete; do not quote AC-74 as PASS until it is filled in and the PR #145 review is done. It is a manual test: label it manual wherever it is quoted.

## How to run it (about 30 minutes, local, synthetic data)

Use the local application with the demo seed, not the shared deployed service: the Host steps change queue data.

1. Start PostgreSQL and the app as in the README (for example `npm run db:migrate`, `npm run db:seed`, `npm run build:client`, then `npm run start` with `NODE_ENV=production`), or the Docker Compose steps in `docs/labs/lab-05/deployment.md`.
2. Open the app in one browser profile. Use **only the keyboard** (Tab, Shift+Tab, Enter, Space, Arrow keys, Escape); do not touch the mouse or touchpad during a step. Sign in as `customer01@dineq.test` for the Customer rows and as `host1@dineq.test` for the Host rows (password from the private handoff or your local `.env`; never write it here).
3. For each row below, do the steps, then record PASS or FAIL and a short note. A row passes only if every part of the expected result is true.
4. Record the environment once in the header table. Do not edit a result after the fact; add a new dated line instead.

| Item | Value |
| :-- | :-- |
| Tester and role | PpAnpt (Anapat), Customer and Host rows |
| Date and time (Asia/Bangkok) | 2026-12-03 |
| Browser and version | NOT RECORDED by the tester (fill in before AC-74 is quoted) |
| Operating system | Windows 11 |
| Commit or revision tested | feature/final-04-ui app code (PR #143, built at 4dc720d; later commits only change capture files), production build on a local seeded TEST database |
| Screen reader used | none (not part of AC-74) |

## Customer rows

| # | Flow | Keyboard steps | Expected | Result | Note |
| :-- | :-- | :-- | :-- | :-- | :-- |
| K-01 | Sign in | Tab to the e-mail field, type, Tab, type the password, press Enter | Signed in without the mouse; the next page shows the focus ring on the first control or the page heading | FAIL | Signed in by keyboard, but focus stayed on body: no focus ring on the first control or the page heading |
| K-02 | Focus is visible | Press Tab through the whole Queues page | Every focused control shows a visible focus indicator; the order follows the visual order | PASS |  |
| K-03 | Join | Tab to the party size field, type a size within the limit, press Enter | A ticket is created; the page moves to My queue and the new ticket is announced in the text | PASS |  |
| K-04 | Join rejection | Type a size above the limit and press Enter | The form does not submit and the browser or page message names the limit; focus stays on the field | PASS |  |
| K-05 | My queue filter | Tab to Status, choose a value with the Arrow keys, Tab to Apply filter, press Enter; then Clear filter | The list changes to the chosen status, then returns to all tickets; focus is visible on each control | PASS |  |
| K-06 | Cancel with the dialog | Tab to Cancel queue, press Enter; in the dialog check where focus is; press Escape | The confirmation dialog opens with focus inside it (on Keep my place); Escape closes it and focus returns to Cancel queue; the ticket is still WAITING | PASS |  |
| K-07 | Cancel confirmed | Open the dialog again, Tab to Yes, cancel my queue, press Enter | The ticket becomes CANCELLED and the result is shown in the text | PASS |  |
| K-08 | Sign out | Tab to Logout, press Enter | Back to the sign-in page | PASS |  |

## Host rows (Customer 02 joins first so there is something to call)

| # | Flow | Keyboard steps | Expected | Result | Note |
| :-- | :-- | :-- | :-- | :-- | :-- |
| K-09 | Host sign in and list | Sign in as the Host with the keyboard; Tab through the waiting list | The waiting list is reachable; focus is visible on every button | PASS |  |
| K-10 | Call Next | Tab to Call Next, press Enter | The oldest WAITING ticket becomes CALLED and the result is shown in the text | PASS |  |
| K-11 | Complete | Tab to Complete for that ticket, press Enter | The ticket becomes COMPLETED | PASS |  |
| K-12 | Close queue with the dialog | Tab to Close queue, press Enter; press Escape; open it again and confirm with Enter | Escape closes the dialog and focus returns to the trigger; confirming closes the queue and shows CLOSED | PASS |  |
| K-13 | Reopen | Tab to Open queue, press Enter | The queue shows OPEN | PASS |  |

## Run log (append only)

| Date | Entry |
| :-- | :-- |
| 2026-12-03 | First manual run by the tester: K-02..K-13 PASS, K-01 FAIL (focus stayed on `body` after sign-in). Results reported by the tester to the assistant, who recorded them as given. |
| 2026-12-03 | K-01 fix implemented on `fix/ac74-login-focus` (focus moves to the page `h1` after sign-in) with automated E2E-20 (RED `ac74-focus-red`, GREEN `ac74-focus-green`). The automated test is not the manual retest. **K-01 manual retest: PENDING.** |
| 2026-12-03 | K-01 manual retest by BBINGOAL on a build with the first fix: **still FAIL**, for a different reason. Focus was on `<h1 tabindex="-1">` (not `body` any more) but no ring was visible: outline `none`, `:focus-visible` did not match. He did not confirm why the first run left focus on `body`. Reported to the assistant and recorded as given. |
| 2026-12-03 | Second K-01 fix on `fix/ac74-login-focus`: `client/src/focus.css` gives the focused heading a 3 px outline independent of `:focus-visible`. Automated E2E-21 (RED `ac74-outline-red`: 2 failed / 22 passed; GREEN `ac74-outline-green`: 24 passed) is not the manual retest. **K-01 manual retest on the new build: PENDING.** Browser name/version still not recorded. |
| 2026-12-03 | K-01 manual retest 3 reported by the tester: **FAIL**, same as retest 2 (focus on `<h1>`, outline `none`, `box-shadow` none, `:focus-visible` not matching). The assistant checked the local server afterwards: it served `assets/index-Co9nqSWp.css`, which contains `h1[tabindex="-1"]:focus{outline:3px solid #9b4b00}`. Because the reported computed outline contradicts that rule, **the build the tester loaded is unverified** (possible cause: a page or cache from before the restart). The result is recorded as reported; it is not treated as a verdict on the second fix until the asset hash in the tester's page is confirmed. |
| 2026-12-03 | K-01 manual retest 4 on the merged build (local production build served at `localhost:3200`, same `fix/ac74-login-focus` code as PR #145 after merging `sprint-3-staging`): **PASS**, reported by the tester as given. The tester did not report the CSS asset name or the browser name/version, so the environment row stays incomplete. With this entry every row K-01..K-13 has at least one recorded manual PASS (K-02..K-13 from the first run, K-01 from this retest); the original K-01 FAIL results above are kept. |
| 2026-12-03 | **Correction to the entries for retests 2, 3 and 4.** Entries above that name BBINGOAL as the tester of retest 2 were an assumption by the assistant, not something the reports stated. BBINGOAL has since said he did **not** run the new manual test, so the tester of retests 2, 3 and 4 is **unconfirmed**. The results are kept as reported by the PpAnpt chat session, but who performed them, in which browser and version, and on which source/build is **PENDING CONFIRMATION**. The reviewer's Chromium run on PR #145 is an automated check, not this manual test, and is not copied into the tester or environment fields. AC-74 is not claimed PASS. |
| 2026-12-03 13:15:16 (Asia/Bangkok) | **Separately identified run, confirmed human observation by Siwarak Chatvichai (BBINGOAL):** Customer K-01 landing focus on local production source `73e2fce134cb83ee4836a865809bf5b6e968b87d` (Chromium 158.0.8127.18, `http://localhost:33148`, CSS `index-BTeM_OW4.css`). **Setup-assisted:** synthetic credentials were prefilled and the tester submitted with Enter, then confirmed seeing the brown outline. Observed: focus on the `h1` "Restaurant queues", solid brown `rgb(155,75,0)` outline; local screenshot/JSON retained by the reviewer. This confirms only the Customer landing-focus observation; it does **not** cover manual credential entry, the Host flow or K-02..K-13. This browser metadata must not be used to fill the environment of any earlier run; the tester, browser and build of retests 2-4 reported through the PpAnpt session remain pending confirmation. AC-74 is not claimed PASS. |

## Out of scope for AC-74

The No-show, Seat and Release dialogs of F-05 have their own keyboard handling (Escape, focus trap) that is tested in the automated Playwright journeys (E2E-10, E2E-11); they are not part of this checklist and a full manual audit of them is not claimed.

## Revision History

| Version | Date | Change |
| :---- | :---- | :---- |
| v0.1 | 2026-11-29 | Create the checklist; no result recorded; AC-74 stays PLANNED until a person fills it in |
| v0.2 | 2026-12-03 | Record the first manual run (12 PASS, 1 FAIL) and the K-01 fix; retest pending |
| v0.3 | 2026-12-03 | Record the failed K-01 retest and the second fix; retest pending |
| v0.4 | 2026-12-03 | Record retest 3 (FAIL, build identity unverified); retest pending |
| v0.5 | 2026-12-03 | Record K-01 retest 4 (PASS); browser name/version still missing |
| v0.6 | 2026-12-03 | Correct the tester attribution of retests 2-4 (unconfirmed); no result changed |
| v0.7 | 2026-12-03 | Append the separately identified, setup-assisted Customer K-01 observation by BBINGOAL |
