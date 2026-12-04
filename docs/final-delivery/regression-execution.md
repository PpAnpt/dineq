# FINAL-06 regression execution ledger

Version 0.1, 4 Dec 2026. Owner: BBINGOAL. Preliminary local verification only: #135/#136 remain open; the assembled final candidate and independent/deployed checks are not complete.

## Scope and safety

- Baseline source: sprint-3-staging 940486f517217921db20d9463c3c7f1b5b24123b after #147. Record exact source in each output; do not present this as the future Final main/revision.
- Fresh worktree, lockfile install, newly initialized local PostgreSQL 18 cluster on loopback port 35476; dedicated final06_dev and final06_test. No existing project/shared/production DB is reset.
- Run the existing API/DB suite and the unchanged browser journeys. New production Playwright config runs Express NODE_ENV=production on its own port against TEST_DATABASE_URL; build the client first. The standard suite stays available for comparison.
- Supplemental regression configuration, not a new business contract or invented RED. Do not change expectations/assertions to make this run pass.
- AC-73: existing script, isolated test DB only, 100 tickets / 20 concurrent requests, 40 warm-up and 500 measured requests per endpoint. Reset fixtures only within the dedicated local cluster between suites; no suite runs concurrently against it.
- Docker local engine unavailable at preflight; do not label Docker reproduction verified from static inspection. A fresh worktree is not a clean clone. Full clean-clone verification and same-final-source checks remain required.

## Commands

With private local environment values configured and a dedicated *_test database:

```powershell
npm ci
npm run db:migrate
npm run db:migrate -- --test
npm run db:seed
npm run test:record -- final06-preflight-api-20261204
npm run build:client
npm run test:review --workspace=client
# Production build, same existing browser cases, no Vite server:
npm exec --workspace=client -- playwright test --config=playwright.production.config.js
```

For production browser output use the JSON reporter plus full console log and exact config/source SHA. The standard E2E evidence wrapper currently invokes the default config; do not call that wrapper and label it production.

## Results and remaining gates

Actual run results will be added after completion. Preserve unsuccessful attempts and environment corrections. Do not set final-verification-matrix PASS from this preliminary run. Refresh regression after #135/#136 or subsequent feature changes; actual release/deploy, persistence, independent UAT/decision, final clean reproduction and cloud measurements (if required) remain separate gates.
