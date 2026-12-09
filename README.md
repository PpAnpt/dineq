# DineQ

Restaurant walk-in queue management (CPE334 Theme 9)

Express/PostgreSQL API, session authentication, queue joining, Host queue operations, cancel, no-show and table seating, several queues, and a React + Vite client, tested with Vitest, Supertest and Playwright. The release as deployed is described in **Current release** below; the sections after it are the original Sprint 1 setup notes.
P1 contracts were merged in [PR #1](https://github.com/PpAnpt/dineq/pull/1)
at `2d87368346ff18b5aabf06e5346c1142740c63a2` before the P2 implementation.
P3 builds on the merged P2 infrastructure in [PR #2](https://github.com/PpAnpt/dineq/pull/2)
at `8f4dc4e23bd06adecdca65beb40067d3137e5120`.

## Final integration candidate (5 December 2026)

New work targets `sprint-3-staging`; the deployed Sprint 2 release below remains unchanged. F-07b Host/event history (#141), F-08 summary (#142), bounded UI/focus/deep-link fixes (#143–145), regression configuration (#149) and insert-only demo preparation (#150) are integrated. F-08 totals count tickets joined in the selected period and show their current statuses; unknown `status` queries are ignored.

FINAL-06 found a Windows-specific advisory in the existing transitive cross-spawn 7.0.6. The proposed corrected candidate `9c6a89d648df8a0fd1cb0ea3162f961aa3048f10` updates only the lockfile to compatible 7.1.2 and has source-qualified local regression/reproduction results. It still needs peer integration/release review; it is not deployed or independently accepted. See [candidate verification and retained failures](docs/final-delivery/candidate-verification.md) and [remaining limitations](docs/known-limitations.md). Manual AC-74 metadata, AC-75 peer/deployed checks and independent Final UAT are not claimed complete.

For existing journeys against the built Express production UI, run `npm run build:client` then `npm run test:e2e:production`; it uses the separate `TEST_DATABASE_URL` and does not automatically write evidence. Follow [the recording requirements](docs/final-delivery/regression-execution.md) for the assessed candidate.

## Current release: Sprint 2 and Lab 7 (29 November 2026)

This section describes the product as released and deployed. The sections after it keep the original Sprint 1 setup notes; where they differ, this section wins.

| Item | Value |
| --- | --- |
| Accepted Sprint 1 baseline | tag `v1.0-sprint1` = `eaa555dfb062d3fc627a374cd55a910b6d609509` |
| Release candidate (deployed) | tag `v2.0-sprint2-rc1` = `f3e7c637457dd4f1f78e9bfabda513359fbcb538` on `main`, release PR #120 |
| Deployed service | https://s21271a0d-4d7hbszvwq-as.a.run.app, Cloud Run revision `s21271a0d-00008-g6r`, deploy run 46151508392 |
| Integration branch | `sprint-2-staging` (it moves after the release with documents and evidence only; `main` stays at the tag) |
| Test records of the candidate | `docs/evidence/s2-integration.txt` (API/DB 289 passed / 0 failed / 0 skipped), `docs/evidence/s2-e2e.txt` (11 passed), `docs/evidence/s2-cross-feature-e2e.txt` (15 passed) |

### What is implemented

| Feature | Behaviour |
| --- | --- |
| F-01 to F-03 (Sprint 1) | login, roles, Customer joins a queue, assigned Host calls the next ticket (FIFO) and completes it |
| Lab 7 change | the party size limit is per queue (`max_party_size`, 1 to 10, default 8; the main demo queue is 10) instead of a fixed 1 to 8 |
| F-04 | the owner cancels a WAITING ticket (a new join gets a new number) |
| F-05 | the assigned Host marks a CALLED ticket NO_SHOW, seats it at a free table that fits the party (capacity rule), and releases a table |
| F-06 | several named queues; the assigned Host opens and closes a queue |
| F-07a | the Customer filters their own history by status and date range |
| F-09a | an oversized request body returns `413 PAYLOAD_TOO_LARGE` |
| Planned, not implemented | F-07b, F-08, AC-74 to AC-76 (AC-73 was measured locally, see below) |

### API

All JSON; success is `{ "data": ... }`, failure is `{ "error": { "code", "message" } }`. Identity and role always come from the session cookie, never from the request.

| Method and path | Who | Purpose |
| --- | --- | --- |
| `GET /api/health`, `GET /api/ready` | public | liveness, and database readiness |
| `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` | public, session, session | session lifecycle (`dineq_session` cookie) |
| `GET /api/queues` | any signed-in user | queues with `name`, `status`, `maxPartySize`, `isAssigned` |
| `POST /api/queues/:queueId/entries` | Customer | join with `{ partySize }` |
| `GET /api/me/entries?status&from&to` | Customer | own tickets, newest first, optional filters |
| `GET /api/entries/:entryId` | the owning Customer, or the Host assigned to its queue | one ticket |
| `POST /api/entries/:entryId/cancel` | the owning Customer | cancel a WAITING ticket |
| `GET /api/queues/:queueId/entries` | assigned Host | WAITING and CALLED tickets |
| `PATCH /api/queues/:queueId` | assigned Host | `{ status: "OPEN" or "CLOSED" }` |
| `POST /api/queues/:queueId/call-next` | assigned Host | call the oldest WAITING ticket |
| `POST /api/entries/:entryId/complete` | assigned Host | complete the CALLED ticket |
| `POST /api/entries/:entryId/no-show` | assigned Host | mark the CALLED ticket NO_SHOW |
| `POST /api/entries/:entryId/seat` | assigned Host | seat the CALLED ticket at `{ tableId }` |
| `GET /api/queues/:queueId/tables`, `POST /api/tables/:tableId/release` | assigned Host | list tables, release one |

Check order, error codes and response shapes are in `docs/system-sds.md` (C.6 and C.9). A mutating request whose `Origin` is not `APP_ORIGIN` gets `403 ORIGIN_NOT_ALLOWED`.

### Environment variables

Configuration comes only from environment variables; `.env.example` lists them. No secret belongs in Git, the README, test output or a PDF.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL`, `TEST_DATABASE_URL` | application and test databases (the test database name must end in `_test`) |
| `PORT`, `APP_ORIGIN`, `SESSION_TTL_SECONDS`, `NODE_ENV`, `COOKIE_SECURE` | server port, the one allowed browser origin, session lifetime, mode (`production` serves the built client), cookie security |
| `SEED_DEMO_PASSWORD` | demo password for the seed only (stored as Argon2id) |
| `POSTGRES_PASSWORD`, `COMPOSE_PORT`, `COMPOSE_APP_ORIGIN` | Docker Compose only |
| `E2E_API_PORT`, `E2E_WEB_PORT`, `VITE_DEV_PORT`, `API_PROXY_TARGET` | browser tests and the Vite dev server |

### Migrations

`node database/migrate.js` (`npm run db:migrate`) applies every `.sql` file in `database/migrations/` that is not yet recorded in `schema_migrations`, in name order, **all inside one transaction** (one `BEGIN`, one `COMMIT`, with an advisory lock so two runners cannot overlap). If a file fails, the whole run rolls back and the database stays as it was. Re-running does nothing.

| File | What it does |
| --- | --- |
| `001_init.sql` | users, sessions, restaurants, queues, entries, events |
| `002_per_queue_party_limit.sql` | `service_queues.max_party_size` (default 8, 1 to 10); the ticket party size ceiling becomes 10 |
| `003_cancel_and_no_show_status.sql` | CANCELLED and NO_SHOW statuses with their timestamp and event rules |
| `004_no_show_seating.sql` | `dining_tables` and the ticket-to-table link (same queue) |
| `005_queue_names.sql` | unique queue names, with a deterministic backfill |
| `006_main_queue_party_limit.sql` | raises the fixed seed queue from 8 to 10 on an existing database |

### Demo data and accounts (seed)

`npm run db:seed` (`docker compose run --rm seed`) creates synthetic data only: `customer01@dineq.test` to `customer30@dineq.test` (CUSTOMER), `host1@dineq.test` (HOST, assigned to Main queue), `host2@dineq.test` (HOST, no queue), `host3@dineq.test` (HOST, assigned to Bar counter); one restaurant; the queues Main queue (limit 10) and Bar counter (limit 8); tables T1 (4 seats) and T2 (10 seats) on Main queue. All accounts use the password in `SEED_DEMO_PASSWORD`. The seed rewrites the demo password hashes, so it must not be re-run on a shared service. The deployment pipeline does **not** run the seed.

#### Insert-only demo preparation (FINAL-05)

For a shared or deployed database use `database/seed/demo-prep.js` instead of the seed. It only inserts the missing demo rows (`host3`, the Bar counter queue and its assignment, tables T1 and T2 on Main queue); it never updates an existing account, password hash, queue, ticket or table. Procedure, conflict-stop conditions and local results: [demo-data-preparation.md](docs/final-delivery/demo-data-preparation.md).

```powershell
node database/seed/demo-prep.js            # dry-run (default): prints the plan, writes nothing
node database/seed/demo-prep.js --apply    # inserts in one transaction; needs DEMO_HOST_PASSWORD only if host3 is missing
node database/seed/demo-prep.js --verify   # read-only checks
```

It reads `DATABASE_URL` and prints neither it nor any password. Running it against production needs separate explicit authorization and an agreed test window; it has been run only on local test databases.

Test-account handoff: demo and tester account passwords are shared privately outside Git, the README, the PDF and screenshots. The repository only contains the account names above.

### Run with Docker Compose (no local Node or PostgreSQL needed)

Docker Desktop with Linux containers and Compose v2. In PowerShell at the repository root (privately fill `POSTGRES_PASSWORD` and `SEED_DEMO_PASSWORD` in `.env`; set `COMPOSE_PORT=18081` and `COMPOSE_APP_ORIGIN=http://localhost:18081`):

```powershell
Copy-Item .env.example .env
docker compose --project-name dineq config --quiet
docker compose --project-name dineq up --build -d --wait
docker compose --project-name dineq run --rm seed
Invoke-RestMethod http://localhost:18081/api/ready
docker compose --project-name dineq down
```

Never print the resolved configuration or use `down -v` to keep the database volume. Details and the fresh-clone check are in `docs/labs/lab-05/deployment.md`.

### Tests and evidence (native, repository root)

```powershell
npm ci
npm test                          # API and database suite on TEST_DATABASE_URL (289 tests at the Sprint 2 candidate; later counts are in docs/evidence)
npm run build:client
npm run test:review --workspace=client
npm run test:e2e                  # Playwright Chromium (15 tests at the Sprint 2 candidate; later counts are in docs/evidence); needs: npx playwright install chromium
npm run test:record -- <label>    # clean tree; writes docs/evidence/<label>.txt and .json
npm run test:e2e:record -- <label>
```

AC-73 performance measurement (local; starts nothing itself, refuses a database whose name does not end in `_test`): with the API running in production mode on a seeded test database, set `DATABASE_URL`, `DINEQ_MEASURE_EMAIL` and `DINEQ_MEASURE_PASSWORD`, then `node server/scripts/measure-latency.js --base-url http://localhost:PORT --label <label>` (record: `docs/evidence/ac73-latency.txt`). The manual keyboard checklist for AC-74 is `docs/sprints/sprint-3/ac74-keyboard-checklist.md` (not executed).

### Deployment procedure

Push or merge to `main` runs the full CI for that commit; if it passes, the deploy job signs in with Workload Identity Federation (no key file), builds and pushes the image tagged with the full commit SHA, updates and runs the Cloud Run migration job (`node database/migrate.js`) and waits for it, deploys the Cloud Run service only after the migration succeeded, then smoke-tests `/api/health`, `/api/ready` and the UI root. There is no automatic rollback; recovery is a reviewed forward fix through the same pipeline. The release record, decisions and post-deploy checks are in `docs/labs/lab-07/release-checklist.md`; the Lab 5 resources are in `docs/labs/lab-05/deployment.md`.

Known limitations of this release: `docs/known-limitations.md`. Requirements, contracts and the traceability matrix: `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, `docs/sprints/`, `docs/traceability.md`.

## Prerequisites

- Windows PowerShell, Git and npm.
- Node.js 20.19+ on the 20.x line, or 22.12+; verified with Node 24.14.0 / npm 11.9.0.
- PostgreSQL 15+ with a running local server; verified with PostgreSQL 18.
- PostgreSQL command-line tools (`createdb`, `psql`, optionally `pg_ctl`) on PATH,
  or use their full path as in the examples below. Adjust `18` to your installed version.

## Setup from the repository root

```powershell
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Create two empty databases on your PostgreSQL server. For a standard installation
listening on port 5432, use an account permitted to create databases (`postgres`
below is an example account). `-W` prompts for its password without putting it in Git:

```powershell
$pgBin = 'C:\Program Files\PostgreSQL\18\bin'
& "$pgBin\createdb.exe" -h localhost -p 5432 -U postgres -W dineq_dev
& "$pgBin\createdb.exe" -h localhost -p 5432 -U postgres -W dineq_test
```

Edit `.env` locally. Replace the username/password placeholders in **both** URLs
with the account that owns these databases; URL-encode reserved characters in
credentials. Match the actual host/port. Set `SEED_DEMO_PASSWORD` to a local demo
password; no real credential belongs in this README, test output or commits.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Development database (`dineq_dev`); startup fails if missing |
| `TEST_DATABASE_URL` | Separate test database (`dineq_test`); never falls back to dev |
| `PORT` | API port, default `3000` |
| `APP_ORIGIN` | Frontend origin for F-01, default `http://localhost:5173` |
| `SESSION_TTL_SECONDS` | Positive session lifetime for F-01, default `3600` |
| `NODE_ENV` | Runtime environment, e.g. `development` |
| `COOKIE_SECURE` | `true` for HTTPS or `false` for local HTTP |
| `SEED_DEMO_PASSWORD` | Required by seed/tests; stored only as Argon2id in the DB |

Then migrate **both** databases, seed dev and test:

```powershell
npm run db:migrate
npm run db:migrate -- --test
npm run db:seed
npm test
```

Tests reset and seed the test database automatically. The reset helper verifies
that the URL names a separate database ending in `_test` and that the supplied
pool actually connects to it before truncating application tables.
Do not use a shared database containing valuable data as `TEST_DATABASE_URL`.

## Run the API

```powershell
npm run dev
```

Or run without nodemon using `npm start`. In another PowerShell window:

```powershell
Invoke-RestMethod http://localhost:3000/api/health | ConvertTo-Json -Depth 3
```

Expected response: `{ "data": { "status": "ok" } }`. Press Ctrl+C to stop the API.
Use the frontend below to log in and join a queue. F-03
([PR #14](https://github.com/PpAnpt/dineq/pull/14)) is now merged into staging
at `64cfaf1` and integrated into the Sprint 1 baseline, so Host operations run from
this checkout without a separate backend worktree.

## Run the Sprint 1 client (P6)

Run `npm ci` at the root after pulling this branch; `client/` is an npm workspace.
The client follows the [React](https://react.dev/learn/creating-a-react-app) and
[Vite](https://vite.dev/guide/) setup and uses plain CSS with no UI library.
Set these values in the root `.env` (keep your existing database URLs/password):

```dotenv
PORT=3000
APP_ORIGIN=http://localhost:5173
COOKIE_SECURE=false
```

From the repository root, in PowerShell window 1:

```powershell
npm run db:migrate
npm run db:seed
npm run dev
```

From the same root, in PowerShell window 2:

```powershell
npm run dev:client
```

Open **http://localhost:5173/login**. Use `localhost` consistently, including in
`APP_ORIGIN`; `127.0.0.1` is a different origin. Vite uses port 5173 with
`strictPort` and proxies `/api` to `http://localhost:3000`, preserving the browser
Origin and same-origin HttpOnly Cookie. API port 3000 is the proxy target; change
`client/vite.config.js` too if you choose a different API port. No password, user
identity or role is saved in browser storage. Login sends credentials, then
`/auth/me` supplies the role; Host navigation uses the assigned queue's `id` from
`/queues`, never its restaurant ID. Full-page links support direct URLs/reload
and browser Back/Forward via Vite's SPA fallback.

Build the client with:

```powershell
npm run build:client
```

This writes ignored `client/dist/`. With `NODE_ENV=production` the Express server serves that build (this is how the Docker image and Cloud Run run it); in development use the Vite dev server as described here.

If the page shows `Unable to check session` with `502`, the UI has loaded but
the API request is failing through the proxy. Keep the API process running as
well as Vite, and start PostgreSQL before starting the API. For this workspace's
isolated instance, use the `pg_ctl` command in the local database section below.
Check both addresses from PowerShell:

```powershell
Invoke-RestMethod http://localhost:3000/api/health | ConvertTo-Json -Compress
Invoke-RestMethod http://localhost:5173/api/health | ConvertTo-Json -Compress
```

Both should return `{"data":{"status":"ok"}}`. An anonymous request to
`/api/auth/me` should return 401; the client handles that by showing Login.
After restoring API/DB connectivity, click Retry or reload the page. A 502 is
not a normal signed-out state.

Run the three UI review regressions with Vite running and Google Chrome
installed (headless, API response fixtures, no database writes):

```powershell
npm run test:review --workspace=client
```

They check refreshed Host state after both 409 conflicts and the CLOSED queue
explanation. They are separate from the real-DB API suite (`npm test`) and the
Playwright E2E journeys below.

### E2E journeys (Playwright, Chromium)

One-time install of the browser (Windows PowerShell, repo root):

```powershell
npm install
npx playwright install chromium
```

Run (starts the API on the **test** database and the Vite client itself, resets and
seeds `TEST_DATABASE_URL` before every test, writes screenshots to
`docs/evidence/screenshots/DEMO-0X-step-N.png`):

```powershell
npm run test:e2e
```

E2E starts a separate API on 3100 and Vite on 5273. Override them with
`$env:E2E_API_PORT="3200"` and `$env:E2E_WEB_PORT="5373"` before running
`npm run test:e2e`. The proxy and allowed Origin follow these values. The suite
refuses to reuse existing servers, so it can never hit the
dev database. Record a run on a clean tree with
`npm run test:e2e:record -- <label>` (writes `docs/evidence/<label>.txt/.json`).

DEMO-01:

1. Use two separate browser profiles (or a normal window and an InPrivate window)
   so the Customer and Host have separate session Cookies.
2. Log in as `customer01@dineq.test` with your local `SEED_DEMO_PASSWORD`.
   On `/queues`, choose party size 4 and Join. `/my-queue` shows a WAITING ticket.
3. Log in as `host1@dineq.test` in the other profile. Login opens its assigned
   `/host/queues/:queueId`. Call Next shows CALLED; Complete shows COMPLETED.
4. Click Refresh on the Customer's `/my-queue`; that same ticket now says COMPLETED.
5. Logout revokes the session. `host2@dineq.test` has no assigned queue and sees
   that empty state.

All accounts use the local seed password. Re-seeding preserves entries; if the
dev queue already has a CALLED ticket, complete it before running the demo.
Do not reset a development database to run tests; tests use `TEST_DATABASE_URL`.

P6 verification is recorded in `docs/evidence/p6-browser-check.txt` and
`docs/evidence/p6-screenshots/`. Desktop browser control was unavailable, so this
was an automated headless Chromium walkthrough against the seeded dev DB,
**not a manual walkthrough**. Since F-03 was still open, its backend ran from an
isolated worktree at `0867b8ca9924c211d467358815c366b773fa06de`; the UI branch
itself starts from staging `facb223759e69c7d79929d138561e51d50866770`.
That original verification preceded the merge of PR #14. The current baseline
now includes it; review follow-up results are recorded separately. UI-only empty,
CLOSED and error response fixtures are identified separately in the transcript;
the DEMO-01 journey, authentication and conflict checks used real API/DB data.

## F-01 authentication and role protection

| Method / endpoint | Behavior |
| --- | --- |
| `POST /api/auth/login` | Public; send `{ email, password }`; returns `{ data: { id, email, role } }` and the `dineq_session` Cookie |
| `GET /api/auth/me` | Returns the current session user's identity and server-stored role |
| `POST /api/auth/logout` | Revokes the current session in PostgreSQL, clears the Cookie and returns 204 |

Passwords are verified with Argon2id. Login generates a new 32-byte random token;
only its SHA-256 hash is stored in `sessions`, with server-enforced expiry from
`SESSION_TTL_SECONDS`. The Cookie is HttpOnly, SameSite=Lax and Secure when
`COOKIE_SECURE=true`. Missing, unknown, expired, revoked or inactive-user sessions
are rejected with `401 UNAUTHENTICATED`. Invalid credentials return the same
`401 INVALID_CREDENTIALS` for an unknown email, wrong password or inactive account.

For `/api`, Origin checks run before Session checks; protected endpoints check
Session and endpoint Role before parsing JSON. Only Login and Health are public.
Mutating requests with an Origin Header different from `APP_ORIGIN` return
`403 ORIGIN_NOT_ALLOWED`; an absent Header is allowed. Identity and Role never
come from client-supplied body, query or identity headers.

The Host-only list, call-next and complete routes enforce the HOST Role.
Customers receive `403 FORBIDDEN` even with malformed JSON or an invalid path
UUID. F-03 now supplies assignment checks, FIFO Call Next and Complete.

## Database scripts and demo accounts

Root npm workspaces include `server/`, `database/` and `client/`. Each declares its own
dependencies, with one root `package-lock.json`; run `npm ci` once at the root.
ESM imports and `.env`/migration paths resolve relative to their modules, so the
scripts also work from the corresponding workspace on Windows.

Migrations apply the sorted `.sql` files that are not yet recorded, all in one transaction, serialize concurrent
runners with a PostgreSQL advisory lock and record filenames in `schema_migrations`.
Rerunning an applied migration does nothing. Add a new migration for future schema
changes instead of editing already-applied SQL.

Seed provides `customer01@dineq.test` through `customer30@dineq.test`,
`host1@dineq.test` assigned to the demo queue, unassigned `host2@dineq.test` and (since Sprint 2) `host3@dineq.test` for the Bar counter queue.
All use the password you chose in `SEED_DEMO_PASSWORD`. Re-seeding refreshes their
password hashes and preserves existing IDs, queue status, tickets and counters.
It adds one synthetic restaurant and one OPEN queue on an empty database.

Test helpers in `server/tests/helpers/index.js` expose `resetAndSeed()`,
`createTestApp()`, `getTestPool()`, `closeTestPool()` and `loginAs(email)`.
`loginAs` calls the real F-01 login API and returns the session Cookie; it does not
bypass authentication. Test files run
serially because they share a resettable test database; a test can still issue
30 concurrent requests through the test pool (maximum 40 connections).

## Record test evidence

Commit source/config changes first, then run:

```powershell
$recordLabel = 'local-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
npm run test:record -- $recordLabel
```

This creates `docs/evidence/<label>.txt` (command, tested commit SHA, ISO time,
Node version, full stdout/stderr, exit code) and `<label>.json` (Vitest report).
The recorder rejects changes outside `docs/evidence`, invalid labels and existing
labels, and returns the actual test exit code. Use a fresh label for another run.
Commit evidence separately from the code it tests. Labels already committed in
`docs/evidence` (for example `p2-infra-green`) cannot be reused, even in a fresh
clone. The timestamp above creates a new label; wait a second or choose another
label if you run it twice within the same second. `INFRA-*` smoke tests verify
infrastructure only; feature AC results are mapped to the actual feature tests
and recorded source commit in `docs/sprints/sprint-1/test-spec.md`.

## Local database instance in this workspace

This working copy has an isolated PostgreSQL 18 instance under ignored
`.local/postgres`, listening on `127.0.0.1:55432`, with both databases already
created. Its randomly generated database and demo credentials are in the ignored
`.env`; the example file uses the standard port 5432 for other installations.
The local data directory and `.env` are machine-specific and are not included in a clone.

To restart this instance after reboot, from this repository root:

```powershell
$pgBin = 'C:\Program Files\PostgreSQL\18\bin'
$pgData = Join-Path (Get-Location) '.local\postgres'
$pgLog = Join-Path (Get-Location) '.local\postgres.log'
& "$pgBin\pg_ctl.exe" -D $pgData -l $pgLog -o '-p 55432 -h 127.0.0.1' -w start
```

To stop it after stopping the API:

```powershell
& "$pgBin\pg_ctl.exe" -D $pgData -m fast -w stop
```

## Revision History

| Version | Date | Change |
| --- | --- | --- |
| v0.2 | 2026-11-06 | Add Windows P2 setup, database/seed/test commands and evidence workflow after merged P1 |
| v0.3 | 2026-11-06 | Document F-01 authentication, session lifecycle, middleware order and temporary Host handlers after merged P2 |
| v0.4 | 2026-11-07 | Add P6 client setup, proxy/Cookie behavior, browser demo steps and explicit unmerged F-03 verification dependency |
| v0.5 | 2026-11-07 | Integrate merged F-03, document 502/API/DB startup diagnosis and UI review regression command |
| v0.6 | 2026-11-07 | P8 fresh-clone check: fix the existing-label recording example and clarify baseline/evidence wording |
| v0.7 | 2026-11-29 | Add the Current release section (versions, features, API, environment variables, migrations 001 to 006 in one transaction, seed accounts, Docker Compose, tests and measurement commands, deployment procedure); correct the Sprint 1 statements about the transaction, the seed accounts and the production build. The Sprint 1 setup text below it is kept as written |
| v0.8 | 2026-12-03 | Document the insert-only demo preparation (FINAL-05), the private account handoff, and that test counts are as of the Sprint 2 candidate |

| v0.9 | 2026-12-05 | Record actual Final integration and corrected candidate verification; keep deployed Sprint 2 identity and remaining manual/independent gates distinct |
