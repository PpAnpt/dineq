# Final candidate limitations (5 December 2026)

Candidate verification: [FINAL-06 report](final-delivery/candidate-verification.md). Corrected application source `9c6a89d648df8a0fd1cb0ea3162f961aa3048f10` contains integrated #150 plus the scoped cross-spawn 7.1.2 lockfile correction. Peer integration/CI and release/deployment are separate gates; the Sprint 2 service below is still the last recorded deployed version.

- **Dependency finding retained:** baseline audit flagged cross-spawn 7.0.6 through argon2/cross-env. Compatible 7.1.2 correction has a clean production-dependency audit locally; it is not yet deployed. Advisory applicability is Windows command spawning; no observed exploit or Linux Cloud Run exploit is claimed.
- **Windows worker exit retained:** one corrected Vite browser attempt was 23 passed / 1 failed due to worker process exit 3221226505 before E2E-15. The unchanged case passed alone and a full confirmation plus production-build run passed 24/24 each. Root cause of the native worker exit is unconfirmed; it was not concealed or called a fixed product assertion.
- **Manual keyboard evidence incomplete:** #135 closure explicitly discloses missing tester/browser/build metadata for earlier K-02..13 and K-01 retests. The separate setup-assisted Customer K-01 observation is narrower. Automated 24/24 results do not turn AC-74 into manual PASS.
- **AC-75 incomplete:** images exist but complete peer/deployed UX verification is not recorded. Simulated loading/error responses remain simulated.
- **Production and independent acceptance pending:** actual Final pipeline/main/image/revision/traffic, authorized production demo-prep and fixture readiness, cloud smoke/persistence, HairRoot confirmation/tester/slot, real UAT/affected retests and explicit acceptance are still required. Local Docker success does not fill these gaps. The old deployed service still lacks verified Final demo provisioning.
- **Scope/operations:** generalized restaurant-settings CRUD is not implemented; FR-12's broader wording needs the reviewed bounded interpretation. No self-registration/password recovery/account administration, automatic rollback/down-migration or browser coverage beyond recorded Chromium. Explicit Refresh and the other documented domain limits remain.

The next section is the preserved Sprint 2 deployed-release record. Its Sprint 3 planned statements are historical for that deployment, not claims that the integrated Final features are absent. Do not silently promote candidate checks to full Final PASS.

---

# Known limitations: Sprint 2 and Lab 7 release candidate

Updated 2026-11-29 (Asia/Bangkok). Release candidate: tag `v2.0-sprint2-rc1` = `f3e7c637457dd4f1f78e9bfabda513359fbcb538` on `main`, deployed as Cloud Run revision `s21271a0d-00008-g6r`. The list below is the current one; the Sprint 1 record that follows it is kept as written and marked historical.

## Recorded results (local runs and CI, not the deployed service)

API/DB `s2-integration` 289 passed / 0 failed / 0 skipped (source `5e8c9a7`); Playwright `s2-e2e` 11 passed (source `b05cbd5`) and `s2-cross-feature-e2e` 15 passed (source `d7f31d4`); CI green on the release commit; AC-73 measured locally (`ac73-latency`: p95 6 ms and 16.26 ms against 1000 ms). See `docs/traceability.md` for the per-AC status.

## Not done or not verified

- **Deployed service, only part checked.** After the deploy the owner checked by hand: the main queue limit 10, size 10 accepted, cancel, and four direct API calls from the browser console (size 11 answered 400 `INVALID_PARTY_SIZE`; a Customer on the Host list answered 403; an oversized body answered 413; the history filter answered 200 and, for a reversed range, 400). **Not run on the deployed service:** the Host journey (Call Next, Complete), close and reopen, persistence across a restart, another Customer's ticket (ownership), the date range with matching rows, the scripted post-deploy check (PR #116 is approved but not merged and was not run against it).
- **No demo rows on production.** The pipeline migrates but never seeds, and the owner decided not to add rows: on the deployed service only the main queue exists and there are no tables, so Seat, Release and the second queue are shown only by local and CI evidence.
- **Migration 006 is tied to the demo seed queue id** and also raises a deliberately configured 8 to 10 (accepted, written in AC-26b).
- **A failing migration rolls the whole run back** (one transaction); this is read from `database/migrate.js`, no test forces a failure.
- **No automatic rollback and no down-migration.** Whether the previous application revision would behave correctly with new party sizes, statuses and table-linked records is not established.
- **Sprint 3 not complete:** F-07b, F-08, AC-74 (manual keyboard checklist written, no result), AC-75 and AC-76 are planned. No cross-browser run; AC-73 was not measured on the deployed service.
- **Evidence limits:** the screenshots of the deployed service show no address bar or clock (the console capture S6 prints its own time); the instructor announcement screenshot shows only a relative date. The earlier regenerated Sprint 1 screenshots are not committed.
- **Behaviour limits:** explicit Refresh instead of live updates; a CLOSED queue cannot be joined; no self-registration, password recovery or account administration; demo accounts share one seeded password; the shared test database can accumulate migrations from parallel branches unless a schema or database per branch is used.

## Historical record: Sprint 1 release candidate (7 November 2026)

The text from here to the end is the Sprint 1 record and is **superseded** by the list above where they differ (for example the 413 defect below was corrected by F-09a, and cancel, no-show, tables and several queues are now implemented).

### Sprint 1 record (historical)

Updated 2026-11-07 (Asia/Bangkok). This is a verified staging candidate; acceptance
on `main` and the release tag are pending human review/merge. Evidence is indexed
in [release-verification.md](evidence/release-verification.md).

## Recorded automated results

At `a7a145ec6b870abaed2b3ae13a88e0ffa832818d`: API/DB 108 passed, 0 failed,
0 skipped; Chromium E2E 4 passed, 0 failed, 0 skipped; UI fixture regressions
3 passed, 0 failed, 0 skipped; client production build passed. AC-01..24 are PASS
for their recorded API cases. This does not certify all possible inputs or later
sprints. The README reproduction initially failed only at its already-used
recording label; the corrected timestamp-label command passed in the fresh clone.

## Observed defect outside the current error catalog

An oversized JSON body (>100 KB) is rejected with HTTP 413 but error code
`INTERNAL_ERROR` and message `request entity too large`. Confirmed using a
synthetic login payload in [release-build-ui-checks.txt](evidence/release-build-ui-checks.txt).
No login/session is created. The response does not match the meaning of an
internal server error, and 413 is not specified in the Sprint 1 error catalog.
The merged F-09a contract now defines the correction. On local candidate
`e75a598`, [RED](evidence/f09-payload-red.txt) records 2 failed / 121 passed and
[GREEN](evidence/f09-payload-green.txt) records 123 passed / 0 failed / 0 skipped
with unchanged tests: oversized parsed JSON returns `413 PAYLOAD_TOO_LARGE`,
message `Request body is too large`, and no DB changes or Set-Cookie. Existing
auth/role/resource precedence and small requests are preserved. This corrects
the candidate only; review, integration and deployment remain pending, and the
historical Sprint 1 observation above remains valid for that release.

## Verification not executed

- Manual two-profile DEMO-01 walkthrough: NOT EXECUTED. Desktop browser control
  was unavailable during P6. Headless E2E and real HTTP/SQL process-restart checks
  passed; they are not manual checks.
- Complete manual keyboard/assistive-technology audit and exhaustive
  loading/empty/error-state checklist: NOT EXECUTED. Labels, focus, Enter
  submissions, selected fixture states and selected real errors were checked;
  this is partial coverage. NFR-07's full audit is allocated to Sprint 3.
- Cross-browser, production HTTPS deployment, GCP durability and performance p95
  targets: NOT EXECUTED. Chromium/local PostgreSQL 18/Node 24 on Windows were used.
- Destructive database-loss recovery and restarting the PostgreSQL service were
  not tested. The persistence check stops/restarts the API process against the
  same running DB; TEST-21 also creates a new app/pool.

## Current local behavior and scope

- Minimal plain-CSS UI with explicit Refresh; no live push/polling. Host conflicts
  trigger a re-fetch while retaining the error. A CLOSED queue cannot be joined.
- One restaurant, one queue/counter, fixed local API port 3000 and Vite 5173.
  E2E uses those same ports and requires stopping the dev stack first. E2E resets
  only the separate `_test` database; its contents are disposable.
- Dev startup requires a running PostgreSQL server and both API/client processes.
  A frontend-only startup can display 502; README documents the health checks.
- Seeded synthetic accounts share the locally configured demo password. No
  self-registration, password recovery or account administration is implemented.
- Cancel, no-show, tables, multiple queues, reporting and remaining history/filter
  work are out of Sprint 1 scope. Docker/CI/GCP are due in Lab 5, not implemented
  or claimed complete here. No production hosting is configured by this task.

## Remaining release/submission work

P8 peer review, integration into staging, the reviewed staging-to-main release,
release tag, final PDF Parts A–F, student identity/contribution confirmation,
captions/navigation/page numbers and P9 evidence assembly remain pending. The
theme/assumption confirmations listed in SRS are not claimed to be approved by
the TA. Follow [release-handoff.md](release-handoff.md); no merge/tag was performed
by the release-prep task.

## Sprint 2 F-05 table candidate (local branch only)

Superseded by the [complete local F-05 candidate](evidence/f05-verification.md): No-show, Seat, tables, Release and their UI now have recorded verification, with 003/004/005 integrated. Peer review, staging merge, final F-07a cross-feature checks, non-destructive production demo-data provisioning and deployed-version checks remain separate gates. Table administration is seed/SQL only; full manual accessibility/performance audits are not claimed.

## Revision History

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-11-07 | Sprint 1 release candidate limitations (kept below as historical) |
| v0.2 | 2026-11-29 | Replace the current list with the Sprint 2 and Lab 7 release candidate limitations; the Sprint 1 record is kept and marked historical. Old wording said the Sprint 1 candidate was the current one |

| v0.3 | 2026-12-05 | Add source-qualified Final candidate limitations while preserving Sprint 2/deployed history and unfinished manual/independent gates |
