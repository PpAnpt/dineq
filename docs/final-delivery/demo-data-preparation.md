# DineQ Final — insert-only demo data preparation (FINAL-05 / #136)

Status: **v0.6 (2026-12-09), reviewed insert-only production preparation executed after explicit student authorization.** [Actual release/execution evidence](release-05768a3.md) records dry-run, five inserts, separate five-check verification and read-only API smoke on revision `s21271a0d-00009-6dt`. Sections 10 and 11 retain the earlier local results; they are not rewritten as production runs.

## 1. Decision being proposed

The earlier release decision **D2 = NO** (`docs/labs/lab-07/release-checklist.md` v0.5) kept the deployed service at one queue and no tables. For the final demonstration the student chose to **prepare** the missing synthetic rows so that the second queue, Seat and Release can be shown on the deployed service. Preparing is not permission to run: every production read or write still needs the separately recorded scope authorization and a test window (section 7). The D2 limitation in `docs/known-limitations.md` stays disclosed until a real production run is verified.

## 2. Rows in scope (synthetic only)

| Row | Identity | Notes |
| :-- | :-- | :-- |
| Account `host3@dineq.test` | role HOST | Created only if absent. Password comes from a private run-time input, never from Git. |
| Queue `Bar counter` | id `33333333-3333-4333-8333-333333333333`, restaurant `1111…`, status OPEN | Created only if the id **and** the name are both absent. |
| Assignment host3 → Bar counter | `queue_operator_assignments` | Created only if absent. |
| Table `T1`, 4 seats | id `55555555-5555-4555-8555-555555555551`, queue `2222…` | AVAILABLE. |
| Table `T2`, 10 seats | id `55555555-5555-4555-8555-555555555552`, queue `2222…` | AVAILABLE. |

The main queue, `host1`, customers and all tickets/events already on production are **read for preflight but never modified**.

## 3. Rules

1. **INSERT only.** The procedure has no `UPDATE`, `DELETE`, `TRUNCATE`, `DROP` or `ON CONFLICT … DO UPDATE`. In particular it never touches `users.password_hash` (the full seed does, so the full seed must not be run on production).
2. **Dry-run is the default.** Without `--apply` the procedure prints the plan and writes nothing.
3. **One transaction.** With `--apply`, all inserts commit together or roll back together.
4. **Idempotent.** A second `--apply` on a prepared database inserts nothing and reports "already prepared".
5. **No secrets in output.** Output never prints the connection string or any password/hash.
6. The password for a newly created `host3` is read from `DEMO_HOST_PASSWORD` at run time, hashed with Argon2id, and is required only when the account has to be created.

## 4. Preflight and conflict-stop conditions

The procedure stops **before writing anything** (exit code non-zero, reason printed) when any of these holds:

| # | Condition |
| :-- | :-- |
| C1 | The restaurant `1111…` or the main queue `2222…` is missing (not the expected baseline). |
| C2 | `host3@dineq.test` exists with a role other than HOST. |
| C3 | The Bar counter id exists with a different restaurant or name, or another queue in the restaurant already has the name `Bar counter` under a different id. |
| C4 | A table row with the T1/T2 id exists with a different queue, label or capacity. |
| C5 | The main queue already has a table labelled `T1` or `T2` under a different id. |
| C6 | `DEMO_HOST_PASSWORD` is missing or the placeholder while `host3` must be created. |
| C7 | The schema lacks `dining_tables` or `service_queues.name` (migrations 004/005 not applied). |

Rows that already exist and **match** are reported as "present" and skipped; they are not an error.

## 5. Verification (read-only; run `--verify` explicitly after `--apply`)

Reports PASS/FAIL per check: Bar counter present and OPEN; host3 is an active HOST assigned only to Bar counter; and T1 (4 seats) and T2 (10 seats) present on the main queue with the expected capacity. It checks existence and capacity only. It does **not** assert that a table is AVAILABLE, because a table may legitimately be occupied during the demonstration, and it does not compare before/after row counts: that is covered by TEST-DEMO-04 (unchanged main queue, users and tickets) on the local TEST database. Before a production `--apply`, read the dry-run plan and record the counts manually if they are needed as evidence.

## 6. Failure handling

- Any error inside `--apply` rolls the transaction back; the procedure reports that nothing was written.
- A partial state cannot exist because of the single transaction. If a run is interrupted, re-run the dry-run first and read the plan.
- There is no automatic undo. Removing the added rows would be a separate, individually authorized operation and is out of scope here.

## 7. Production execution (separate authorization, not part of this PR)

- The student runs it from a terminal with their own database credentials, **dry-run first**, then `--apply` only inside an agreed test window and after the release candidate is deployed (the tables migration is already on production).
- Production reads/writes, cloud commands and secret bindings are **not** authorized by this document. No IAM or billing change is implied.
- Record in the release evidence: date/time, who ran it, dry-run output, apply output and the verification output, with no secrets.

## 8. Test design (local TEST database only)

Supplemental safety tests, not new acceptance criteria. Names: `TEST-DEMO-xx`.

| Test | Expectation |
| :-- | :-- |
| TEST-DEMO-01 | On a database that has only the Sprint 2 production baseline (no Bar counter, no host3, no tables) the dry-run lists exactly the five rows of section 2 and writes nothing. |
| TEST-DEMO-02 | `--apply` inserts exactly those rows; verification reports all PASS. |
| TEST-DEMO-03 | A second `--apply` inserts nothing (idempotent). |
| TEST-DEMO-04 | Existing users keep identical `password_hash`; main queue `status`, `max_party_size`, `next_ticket_no` counter, tickets and events are byte-identical before/after (snapshot comparison). |
| TEST-DEMO-05 | Each of C1–C7 stops the run with a non-zero result and **zero** rows written. |
| TEST-DEMO-06 | A table occupied by a live ticket is never altered when the procedure is re-run. |
| TEST-DEMO-07 | A simulated failure on the last insert leaves nothing written (rollback). |
| TEST-DEMO-08 | Output contains neither the password, its hash nor the connection string. |

## 9. Also in this issue (documentation, no new code behaviour)

Verify `README.md`, `.env.example`, `docker-compose.yml`, the Dockerfile and the migration steps against a clean clone and record the real result; describe the private test-account handoff without any password. Differences found are recorded as findings, not silently fixed in unrelated files.

## 10. Local results (TEST database only)

Commands: `node database/seed/demo-prep.js` (dry-run, default), `--apply`, `--verify`. Inputs: `DATABASE_URL`, and `DEMO_HOST_PASSWORD` only when host3 must be created.

| Run | Source | Result |
| :-- | :-- | :-- |
| [final05-demo-prep-red](../evidence/final05-demo-prep-red.txt) | `56da86f` | 19 failed / 361 passed of 380; failures are the RED stub. One of the 20 new cases (TEST-DEMO-07) passed in RED only because the stub throws; it was tightened afterwards to require the injected error, which is stricter |
| [final05-demo-prep-green](../evidence/final05-demo-prep-green.txt) | see the evidence header | 380 passed / 0 failed / 0 skipped (16 files) |

- A manual rehearsal on the TEST database ran dry-run, `--apply` twice and `--verify`; the second apply inserted nothing and all five verification checks printed PASS. `--verify` has no automated CLI test (the underlying `verifyDemoPrep` is covered by TEST-DEMO-02).
- This is a local rehearsal on synthetic data. It is **not** a production run, and no production read or write was made.

## 11. Setup and deployment-readiness check (clean clone, local)

Done 2026-12-03 on a **fresh clone** of this branch at `4423829` (before the edits of this section), a throwaway PostgreSQL 18 cluster on a spare port (since removed) and README steps in order. No production, cloud or shared database was touched.

| Step | Result |
| :-- | :-- |
| `npm ci` | passed |
| `.env` from `.env.example` with local values; `npm run db:migrate` and `npm run db:migrate -- --test` | all six migrations applied to both databases |
| `npm run db:seed` | passed |
| `npm test` | 16 files, **380 passed**, 0 failed |
| `npm run build:client`, `NODE_ENV=production` start | `/api/health` ok, `/api/ready` db connected; `/`, `/login`, `/queues`, `/host/queues/x/history` and `/summary` served the SPA (200); login as host1 worked |
| Demo preparation on the seeded database with the extra rows removed | dry-run listed 5 inserts; `--apply` inserted 5; second `--apply` inserted 0; `--verify` 5 PASS; `--apply` without `DEMO_HOST_PASSWORD` stopped with C6 and wrote nothing |
| `docker compose config --quiet` with placeholder secrets | valid (no output, no error) |
| `docker compose up --build`, image build, migrate job in a container | **NOT VERIFIED**: the Docker engine was not running on this machine (`dockerDesktopLinuxEngine` pipe missing). The Dockerfile copies `database/` (including the new scripts) and production dependencies include `argon2`, `dotenv` and `pg`, but this is a reading, not a run |

Findings:

1. `npm run db:seed` printed "1 restaurant and 1 queue" although it creates two queues, host3 and two tables. Output text only; corrected in `database/seed/seed.js` (no test asserts it).
2. `.env.example` had no variable for the demo preparation password. Added `DEMO_HOST_PASSWORD` (placeholder only).
3. The README described the seed but not the insert-only alternative or the private account handoff. Added.
4. README test counts (289 API / 15 browser) are the Sprint 2 candidate numbers. Labelled as such instead of rewriting history; later counts are in `docs/evidence`.
5. The Docker/Cloud Run image path is still unverified here and must be checked in the release rehearsal (FINAL-07) where Docker is available.

## 12. Actual authorized production preparation — 9 December 2026

After release #152 deployed main `05768a33b5b4d29cf0999229f934984845e00e00`, automation used the student's authorized Cloud Shell session and the reviewed scripts from that image. Dry-run found exactly the five missing rows in section 2 and no conflicts; apply inserted five; separately invoked `--verify` printed five PASS. The existing demo-password secret was temporarily referenced by the job, never printed; migration command and original bindings were restored afterwards. No full seed or ticket mutation was run. The internal read-only smoke subsequently verified table availability and zero active Main tickets separately from structural `--verify`.

See [release evidence and scope limits](release-05768a3.md). This does not claim that HairRoot retested or accepted the new release.

## Revision History

| Version | Date | Change |
| :---- | :---- | :---- |
| v0.1 | 2026-12-03 | Draft the insert-only procedure, conflict-stop conditions, verification and test design for FINAL-05; no production action |
| v0.2 | 2026-12-03 | Record the implementation and local RED/GREEN results; production run still unauthorized |
| v0.3 | 2026-12-03 | Record the clean-clone setup check, findings and what could not be verified (Docker) |
| v0.4 | 2026-12-05 | Align section 5 with `verifyDemoPrep`: it checks existence and capacity, not AVAILABLE status or before/after counts (found in BBINGOAL's pre-PR review) |
| v0.5 | 2026-12-05 | Resolve non-blocking #150 wording: --verify is a separate explicit command, not called automatically by --apply; record peer integration only |
| v0.6 | 2026-12-09 | Record authorized production dry-run/apply/verify and separate readiness smoke on the actual Final revision; preserve historical local results and independent acceptance limits |
