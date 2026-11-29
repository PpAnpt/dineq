# Part C: Sprint 3 status and remaining work

Status words: planned = contract only; in progress = started; implemented = code merged; tested = recorded run; accepted = independently accepted (none yet).

## C.1 Status per feature

| Feature | AC | Contract | Status | Evidence |
| :-- | :-- | :-- | :-- | :-- |
| F-07a Customer history filter | 52 to 57 | `docs/sprints/sprint-3/F-07-history.md` (merged #101) | **implemented and tested locally** (merged #109, merge `890be0f`); not accepted; included in the deployed release `f3e7c63`; on the deployed service the status filter answered 200 and a reversed range 400 (29 Nov, screenshot S9), the rest of its behaviour was not run there | `f07a-red` 15 failed / 173 passed; `f07a-green` 188 passed (`d527981`); `f07a-fix-red` 3 failed then `f07a-fix-green` 194 passed (`d45a2be`); Playwright 8 passed |
| F-09a 413 PAYLOAD_TOO_LARGE | 70 to 72 | `F-09-hardening.md` | **implemented and tested locally** (merged #105, merge `11d6bf5`); included in the deployed release `f3e7c63`; an oversized body answered 413 `PAYLOAD_TOO_LARGE` on the deployed service (29 Nov, screenshot S8) | `f09-payload-red` 2 failed / 121 passed; `f09-payload-green` 123 passed (`e75a598`) |
| F-07b Host history and ticket events | 58, 59 | merged | planned | none |
| F-08 Reporting summary | 60 to 64 | `F-08-reporting.md` | planned | none |
| F-09 performance (NFR-04) | 73 | `F-09-hardening.md` | **measured locally, PASS** (29 Nov 2026, `f3e7c63`): `GET /api/queues` p95 6 ms, `GET /api/me/entries` p95 16.26 ms at 100 tickets and 20 concurrent requests; not accepted, not measured on the deployed service | `docs/evidence/ac73-latency.txt/.json`, tool `server/scripts/measure-latency.js` |
| F-09 keyboard (NFR-07) | 74 | `F-09-hardening.md` | planned (manual checklist written, not executed) | partial Sprint 1 checks and the Enter-on-button steps in E2E-9/E2E-10/E2E-11 only |
| F-09 UX states (FR-15) | 75 | `F-09-hardening.md` | planned | selected states covered by tests |
| F-09 final regression | 76 | `F-09-hardening.md` | planned | pending the integrated record |

## C.2 Remaining work: dated plan to 13 December

Plan around the examination period of 1 to 11 December: the workflows below are small and bounded, with the last two days (12 and 13 December) reserved only for final regression, defects and release. Owners and dates: Siwarak confirmed his two items (F-08 on 6 to 10 December, AC-75 on 10 December) and that F-07b stays with Anapat; Anapat's dates are his planned dates in this table.

| Feature or defect | Current status | Remaining action (dependencies) | Owner and target |
| :-- | :-- | :-- | :-- |
| F-07b (AC-58, 59) Host history and ticket events | contract merged (#101); not started | tests first, then the Host history and event endpoints and the UI (depends on F-07a, done) | Anapat; 8 Dec |
| F-08 (AC-60 to 64) Reporting summary | contract merged (#101); not started | tests first, then the summary endpoint and the Host page (depends on F-05 and F-06 data, done) | Siwarak; 10 Dec |
| AC-73 Performance (NFR-04) | measured locally, PASS (`ac73-latency` at `f3e7c63`); not accepted | optional repeat on the deployed service, only with the owner's permission (depends on a safe window on the shared service) | Anapat; 10 Dec |
| AC-74 Keyboard (NFR-07) | checklist written (`ac74-keyboard-checklist.md`), no result | run the manual checklist locally and record every row (depends on a local seeded app) | Anapat and Siwarak; 11 Dec |
| AC-75 UX states (FR-15) | planned; some states covered by automated tests | screen by state checklist with captures (depends on F-07b and F-08 screens) | Siwarak; 10 Dec |
| AC-76 Final regression | planned | full API/DB suite, Playwright and the post-deploy checks on the final release commit (depends on all of the above) | Anapat and Siwarak; 12 Dec |
| UAT re-tests | the DineQ-owned UAT finding CE-FIFO-01 is resolved (1 of 1); no new partner finding is open | re-test any partner finding raised after this submission and re-run the preserved Sprint 1 and Sprint 2 journeys on the final release | Anapat; 12 Dec |
| Deployed-service checks not yet run | open: Host journey, close and reopen, restart persistence, forbidden roles through the API, Seat, Release and the second queue (no demo rows on production, decision D2) | decide whether to add demo rows with a reviewed insert-only procedure, run the read-only script after its re-review (PR #116), record the results (depends on the owner's permission and a private test window) | Anapat with Siwarak's review; 11 Dec |
| Final video and final release | not started | record the final video of the deployed product, final release PR and deploy, tag, version ledger (depends on all workflows being merged) | both; 13 Dec |
| Technical debt | known, in the readiness review | share `assertAssigned`, make the INFRA schema checks use `current_schema()` everywhere (`docs/known-limitations.md` was updated on 29 Nov, PR #129) | both; before 13 Dec |
