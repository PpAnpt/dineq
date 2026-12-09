# Final release readiness — 9 December 2026

## Actual deployed identity

- [Release PR #152](https://github.com/PpAnpt/dineq/pull/152) merged with a merge commit after the student's separate explicit authorization.
- Main: `05768a33b5b4d29cf0999229f934984845e00e00`.
- Main and reviewed staging candidate have identical Git tree `e1490306fa09d028e1b8171e6e3398113f09ef23`. No additional migrations over the prior main release.
- [Deployment run 48199997014](https://github.com/PpAnpt/dineq/actions/runs/48199997014): **SUCCESS**, including tests, image push, migration, deploy and public smoke.
- Revision: `s21271a0d-00009-6dt`, observed receiving **100%** of service traffic.
- Immutable image: `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s21271a0d/s21271a0d@sha256:0ed807918ee9e80497997808a6278ca4a3697087c36396ac360c934b46f0b522`. This matches the manifest digest printed by the pipeline build for the actual main SHA.
- URL / configured Origin: <https://s21271a0d-4d7hbszvwq-as.a.run.app>.

The old “Lab 5 release” login label is historical UI copy, not a build identifier. `/api/version` is not an implemented version endpoint. Use the pipeline/image/revision chain above.

## Recorded execution

Operator: automation in the student's authorized Cloud Shell session. The student completed Cloud Shell authorization; this does not mean the student manually executed the automated checks. No independent HairRoot execution is attributed to this preparation.

| Stage | Actual result |
| --- | --- |
| Main-source CI | API 380 passed; Node checks 24 passed; Vite browser 24 passed; production browser 24 passed; Docker build succeeded |
| Migration | `s21271a0d-migrate-4hjvk` succeeded; no full seed |
| Public pipeline smoke | Health, database readiness and UI root passed |
| Demo preparation dry-run | `s21271a0d-migrate-gttp2`: missing host3, Bar counter, assignment, T1 and T2; no conflicts, exit 0; no data written |
| Insert-only apply | `s21271a0d-migrate-tcwsw`: **5 inserted**, 0 already present, exit 0 |
| Separate verification | `s21271a0d-migrate-bqnqg`: **5 PASS**, exit 0 |
| Internal API/readiness smoke | `s21271a0d-migrate-zbjpz`: **24 PASS / 0 FAIL**, Cloud Logging timestamp `2026-12-09T01:10:47.725Z` (08:10:47.725 ICT) |
| Job cleanup | Restored `sh -c 'node database/migrate.js'`; temporary `DEMO_HOST_PASSWORD` binding removed; original `DATABASE_URL` and `ADMIN_PASSWORD` bindings retained |

Existing demo password secret `s21271a0d-app-secret-1:latest` was temporarily bound to the execution environment; its value was not retrieved into chat or logged. Existing user password hashes were not updated by demo-prep. No full seed, IAM/billing change, ticket mutation, reset, application restart or release tag was performed by these operations.

## What the internal smoke establishes

- Login/logout works for C1 customer03 and H1/H2/H3 using the existing private demo credential; no password is in evidence.
- Main and Bar are OPEN, limits 10 and 8; H3 is assigned only to Bar.
- T1 (4) and T2 (10) are AVAILABLE with null occupiedEntryId at the observed time; Main has zero active tickets.
- Assigned Host history, summary and entry events return 200 instead of the 7 December 404 observations. Customer can read its own entry events; unassigned/other-queue Hosts receive 403.
- The partner's original ticket #28 (`7c5f7bbd-e276-411e-9733-a1a3dd9205cb`) is still COMPLETED and has 3 events. It was read without modifying it.
- History/summary SPA deep links return 200. This does not establish a full manual UI/keyboard/UX review or correctness of all aggregate values.

Evidence: [manifest](../evidence/final-release-05768a3/manifest.json), [pipeline excerpt](../evidence/final-release-05768a3/pipeline-results-excerpt.txt), [revision](../evidence/final-release-05768a3/revision-image.json), [traffic](../evidence/final-release-05768a3/service-traffic.json), [dry-run](../evidence/final-release-05768a3/demo-dry-run.txt), [apply](../evidence/final-release-05768a3/demo-apply.txt), [verify](../evidence/final-release-05768a3/demo-verify.txt), [executed smoke source](../evidence/final-release-05768a3/api-smoke.mjs), [smoke results](../evidence/final-release-05768a3/api-smoke-result.json), [job restoration](../evidence/final-release-05768a3/job-restored.json).

## Still required

The partner-supplied 7 December result is retained as an earlier partial run, not overwritten. Final UAT/retest on this confirmed revision, named human participation/decision, quiet-window 04C, separately authorized restart/read-back 08B, complete AC-74/75 checks, final PDF/video and acceptance/tag gates remain open. The 24 internal smoke checks are not 24 UAT cases and do not change independent case results to PASS. No new independent acceptance is claimed.

HairRoot should run the full agreed case set on this revision, prioritizing 09–14 that previously failed or were blocked, and retain expected/actual results and evidence. Coordinate 04C and 08B separately; do not assume a restart already happened.
