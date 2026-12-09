# Final release readiness — 9 December 2026

## Actual deployed identity

- [Release PR #152](https://github.com/PpAnpt/dineq/pull/152) merged at **9 December 2026, 07:53:02 ICT** (`2026-12-09T00:53:02Z`), GitHub `merged_by=BBINGOAL`, after Siwarak Chatvichai / BBINGOAL separately confirmed the scope in this chat.
- Main: `05768a33b5b4d29cf0999229f934984845e00e00`.
- Main and reviewed staging candidate have identical Git tree `e1490306fa09d028e1b8171e6e3398113f09ef23`. No additional migrations over the prior main release.
- [Deployment run 48199997014](https://github.com/PpAnpt/dineq/actions/runs/48199997014): **SUCCESS**, including tests, image push, migration, deploy and public smoke.
- Revision: `s21271a0d-00009-6dt`, observed receiving **100%** of service traffic.
- Immutable image: `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s21271a0d/s21271a0d@sha256:0ed807918ee9e80497997808a6278ca4a3697087c36396ac360c934b46f0b522`. This matches the manifest digest printed by the pipeline build for the actual main SHA.
- URL / configured Origin: <https://s21271a0d-4d7hbszvwq-as.a.run.app>.

The old “Lab 5 release” login label is historical UI copy, not a build identifier. `/api/version` is not an implemented version endpoint. Use the pipeline/image/revision chain above.

## Recorded execution

### Named roles and authorization

- **Session owner and decision-maker:** Siwarak Chatvichai / BBINGOAL, the student in this Codex chat. The Cloud Shell prompt was `siwarakbingo`.
- **Who opened Cloud Shell on 9 December:** Codex opened the Cloud Console Cloud Shell panel through the browser in Siwarak's signed-in Google Cloud session. Siwarak then manually clicked **Authorize** and replied “กดเเล้ว”. Siwarak was not recorded as manually typing the commands.
- **Who executed the work:** Codex submitted the GitHub review/approval and merge using BBINGOAL authentication, and entered the Cloud Shell commands through CUA. **GitHub Actions** executed the main-source tests/build/migration/deployment pipeline. Cloud Run Jobs executed demo-prep and the internal smoke.
- **Who authorized release and preparation:** Siwarak / BBINGOAL replied **“ใช่ครับ เพราะเพื่อนต้องตรวจจากตัวที่ Release เเล้วในการ เทส ครับ”** to the explicit question asking permission to merge **#152 into main**, deploy, insert only missing **Bar counter / Host3 / T1 / T2**, and smoke-check without overwriting existing accounts/history. This was on **9 December 2026 before the recorded 07:53:02 ICT merge**. The exact chat-message timestamp is unavailable; no precise consent time is invented.
- **PpAnpt / Anapat:** no authorization from PpAnpt, nor his presence during these operations, is asserted. The authorization above is from **Siwarak**, not Anapat. PpAnpt can confirm his own actions separately.

No independent HairRoot execution is attributed to this preparation. The same roles/scope are recorded in the [manifest](../evidence/final-release-05768a3/manifest.json) and AI-use log. This revision corrects the earlier ambiguous “student” / “BBINGOAL-authorized” phrasing without changing the recorded execution results.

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

## Infrastructure incident — 7 December 2026

The old release was unavailable before the partner run. The reviewer reported Console errors around **17:40–18:53 ICT**; our retained HTTP probes independently reproduced 500/503 at **19:57 ICT**. Cloud Run logs showed Cloud SQL `409 invalidState` for `s21271a0d-pg`, socket `ECONNREFUSED`, process exit(1) and startup probe failure. Cloud SQL was **Stopped**, and the authenticated course portal said the database was **paused to save cost**. The actor, exact pause time and whether an automated policy caused the pause are **unknown**; do not attribute it to a TA or scheduler without an audit record.

**Actual recovery:** Siwarak signed into the course portal in Chrome and authorized recovery in this chat. Codex clicked **Start the database again** through the portal; the Cloud SQL operation was observed starting **20:11:37 ICT**. This was a team-initiated portal resume, not a recorded TA intervention or spontaneous recovery. Health/readiness/login were all 200 by **20:23:42 ICT**, and `/`, `/login`, health and readiness were all reconfirmed 200 at **20:24:27 ICT**. The old revision `00008-g6r` remained in service; Final deployment happened separately on 9 December.

This is an infrastructure availability incident for the Part D register, not a confirmed application-code defect. See the [incident record](incidents/INFRA-20261207-cloudsql.md) for source qualifications, recovery evidence and unknowns. Original Console screenshots offered by PpAnpt are not yet attached; current screenshots must not be substituted for the historical incident.

## Still required

The partner-supplied 7 December result is retained as an earlier partial run, not overwritten. Final UAT/retest on this confirmed revision, named human participation/decision, quiet-window 04C, separately authorized restart/read-back 08B, complete AC-74/75 checks, final PDF/video and acceptance/tag gates remain open. The 24 internal smoke checks are not 24 UAT cases and do not change independent case results to PASS. No new independent acceptance is claimed.

HairRoot should run the full agreed case set on this revision, prioritizing 09–14 that previously failed or were blocked, and retain expected/actual results and evidence. Coordinate 04C and 08B separately; do not assume a restart already happened.
