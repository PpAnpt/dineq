# FINAL-06 regression execution ledger

Version 0.1, 4 Dec 2026. Owner: BBINGOAL. Preliminary local verification only: #135/#136 remain open; the assembled final candidate and independent/deployed checks are not complete.

## Integrated-candidate follow-up (5 Dec)

#135 closed with disclosed limitations and #150 merged at a854d9e. The [candidate verification report](candidate-verification.md) records assembled-source regression, a retained failed dependency audit, compatible 7.1.2 correction and reruns on 9c6a89d. Earlier preliminary runs below remain historical and are not substituted for this candidate. Peer integration/CI, release operations and independent/manual gates remain distinct.

## Scope and safety

- Baseline source: sprint-3-staging 940486f517217921db20d9463c3c7f1b5b24123b after #147. Record exact source in each output; do not present this as the future Final main/revision.
- Fresh worktree, lockfile install, newly initialized local PostgreSQL 18 cluster on loopback port 35476; dedicated final06_dev and final06_test. No existing project/shared/production DB is reset.
- Run the existing API/DB suite and the unchanged browser journeys. New production Playwright config runs Express NODE_ENV=production on its own port against TEST_DATABASE_URL; build the client first. The standard suite stays available for comparison.
- Supplemental regression configuration, not a new business contract or invented RED. Do not change expectations/assertions to make this run pass.
- AC-73: existing script, isolated test DB only, 100 tickets / 20 concurrent requests, 40 warm-up and 500 measured requests per endpoint. Reset fixtures only within the dedicated local cluster between suites; no suite runs concurrently against it.
- Docker local engine unavailable at preflight; do not label Docker reproduction verified from static inspection. The first worktree run is not a clean clone; a subsequent independent native clean-clone run is recorded below. Docker/Compose reproduction and checks on the eventual assembled Final source remain required.

## Commands

With private local environment values configured and a dedicated *_test database:

```powershell
npm ci
npm run db:migrate
npm run db:migrate -- --test
npm run db:seed
$env:APP_ORIGIN = 'http://localhost:5173' # existing API test fixture origin
$env:NODE_ENV = 'test'
npm run test:record -- final06-preflight-api-corrected-20261204
npm run build:client
node --test server/checks/production.test.js server/checks/deploy-workflow.test.js client/tests/live-evidence-lib.test.js
# Production build, same existing browser cases, no Vite server:
npm run test:e2e:production
```

For production browser output use the JSON reporter plus full console log and exact config/source SHA. The standard E2E evidence wrapper currently invokes the default config; do not call that wrapper and label it production.

## Results and remaining gates

| Run / source | Actual outcome | Evidence |
| --- | --- | --- |
| Initial API, 940486f | 359 passed / 1 failed / 0 skipped; INFRA-11 received 403 because caller set APP_ORIGIN to 35477 while this test sends 5173 | [Initial output](../evidence/final06-preflight-api-20261204.txt), JSON sibling |
| Corrected API environment, 789df7b | 360 passed / 0 failed / 0 skipped, 15 files; APP_ORIGIN=5173, NODE_ENV=test; tests unchanged | [Corrected output](../evidence/final06-preflight-api-corrected-20261204.txt), JSON sibling |
| Express production browser, 789df7b | 24 passed / 0 failed / 0 skipped, retries=0; unchanged journeys, production build with real isolated TEST DB; response-controlled loading/error substeps remain simulated | [Full output](../evidence/final06-preflight-production-20261204.txt), JSON sibling; [new captures](../evidence/final06-preflight-production-screenshots/) |
| Node production/deploy/helper checks, 789df7b | 24 passed / 0 failed / 0 skipped | [Output](../evidence/final06-preflight-node-20261204.txt) |
| Legacy UI-fixture checks, 789df7b | Initial 0/3 with ERR_CONNECTION_REFUSED because no localhost:5173 server; after starting Express production UI at that origin: 3 passed / 0 failed / 0 skipped. API is mocked, not backend permission proof | [Corrected output and initial disclosure](../evidence/final06-preflight-ui-fixtures-20261204.txt) |
| AC-73 local production, 1236abf | 100 owned tickets, 20 concurrent, 40 warm-up and 500 samples/endpoint; queues p95 14.16 ms, own entries p95 32.68 ms; both <=1000 ms | [Measurement](../evidence/final06-preflight-ac73-20261204.txt), JSON sibling |
| Native clean clone, 282e667 | New git clone with no copied .env/node_modules; npm ci, .env.example privately filled, both DB migrations, seed, API 360 passed / 0 failed / 0 skipped, client build, production health/ready/login and Host history/summary deep links all passed | [Setup/start output](../evidence/final06-preflight-clean-clone-20261204.txt), [API output](../evidence/final06-preflight-clean-clone-api-20261204.txt), JSON sibling |
| Build/install/migration/seed | Lockfile install and client build passed; migrations 001..006 applied on both newly created local databases; dev seed ran. The stale seed output says one queue although it creates two, already addressed on teammate #136 branch | Local preflight; not a clean-clone/Docker or production run |

Sources 940486f, 789df7b and 1236abf have identical application/test-case code: the latter changes add only regression config/docs and the CI step. Headers identify the actual source for each run. New browser captures are copied to a new directory; overwritten historical capture paths were restored. No previous result/image was replaced.

CI now runs these same existing journeys twice in sequence: default Vite and production Express after building. No assertions, test cases, retry policy or business behavior changed. Preliminary evidence is not final regression on the eventual assembled/released source. Preserve unsuccessful attempts and environment corrections. Do not set final-verification-matrix PASS from this preliminary run. Refresh regression after #135/#136 or subsequent feature changes; actual release/deploy, persistence, independent UAT/decision, reproduction on the eventual final source and cloud measurements (if required) remain separate gates.

The fixture-only UI checks require a running built UI on localhost:5173 (their fixed origin); they do not start it. Start a separately scoped server before `npm run test:review --workspace=client`. These three checks are distinct from the 24 Node checks used by CI.

## Mandatory final-candidate gate (PR #149 review)

**These preliminary runs, including the native clone at 282e667, cannot be used as Final verification or to close #137.** After #135/#136 and required fixes are integrated, record fresh results from the exact assembled candidate: full API/DB suite, build/Node checks, production-browser journeys, native clean reproduction, AC-73 and required configuration/secrets checks. Retain failed attempts. The Final matrix stays INCOMPLETE until actual candidate evidence supports each row; later changes require the affected checks again.

`npm run test:e2e:production` is the named production entry point at both repository root and client workspace; build first. It runs the unchanged journeys, without automatically writing evidence files. The default `test:e2e:record` wrapper still runs Vite and must not be labelled production. For the final run, save a full console log with command, full source SHA, ISO time, Node/environment and exit status, and set `PLAYWRIGHT_JSON_OUTPUT_NAME` to a **new** evidence path while passing `--reporter=list,json` to the production command. Inspect both artifacts; do not infer a PASS just because a file exists. The production application identity and independent UAT remain separate #138 gates.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-04 | Preliminary isolated local runs, retained environment failures, production config/CI and native clean-clone follow-up |
| v0.2 | 2026-12-05 | Address #149 review: explicit final-candidate rerun gate and named production command; no new Final PASS |
| v0.3 | 2026-12-05 | Link integrated candidate correction/regression with retained failed attempts; no deployed or independent acceptance promotion |
