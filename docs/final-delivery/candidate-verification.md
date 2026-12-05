# FINAL-06 integrated candidate verification

Version 0.1, 5 December 2026. Owner: BBINGOAL. **Local automated candidate verification; not a deployed release or independent acceptance.** Review/integration and fresh PR CI remain required. #135 closed with disclosed manual/UX limitations; #136 merged through #150.

## Source ledger

| Stage | Exact source | Meaning |
| --- | --- | --- |
| Integrated baseline after #150 | a854d9efef236a145855fa1e63aa0e5ec1ee00fb | Fresh clone, existing feature/UI/demo integration; production dependency audit found cross-spawn 7.0.6 |
| Retained baseline evidence | 07f50d0 | Records the baseline runs and failed audit; no product change |
| Corrected application candidate | 9c6a89d648df8a0fd1cb0ea3162f961aa3048f10 | Only package-lock.json changes: cross-spawn 7.0.6 -> 7.1.2 within the existing ^7.0.6 range |
| Evidence/document follow-up | Current PR head | No further application, dependency or test-assertion changes; final integration/source/CI must be checked after review |
| Main / Cloud Run / accepted Final identity | PENDING | No main merge, deployment, tag or partner acceptance performed |

## Dependency finding and correction

`npm audit --omit=dev --json` on a854d9e returned exit 1: one critical vulnerable package (cross-spawn 7.0.6 via argon2 -> cross-env), containing three Windows command/argument injection advisories. This is a registry finding, **not evidence that DineQ was exploited or that the Linux Cloud Run service is exploitable**. Maintainer applicability is Windows command spawning with untrusted input; no product exploit is claimed.

Updated only the compatible transitive package to 7.1.2 (not major 8), reinstalled using `npm ci`, then repeated verification. Corrected production dependency audit: exit 0, 0 reported vulnerabilities. Baseline [audit JSON](../evidence/final06-candidate-dependency-audit-20261205.json) and [source/command](../evidence/final06-candidate-dependency-audit-20261205.txt) retained; corrected [JSON](../evidence/final06-corrected-dependency-audit-20261205.json) and [command](../evidence/final06-corrected-dependency-audit-20261205.txt).

Primary maintainer references: [batch-file advisory](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-ghv9-86vm-4v8m), [command-form advisory](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-w3gc-668g-rf8f). An empty audit is scoped to known registry advisories, not proof of zero possible vulnerabilities.

## Actual results

All corrected rows below use application source 9c6a89d648df8a0fd1cb0ea3162f961aa3048f10; browser retries remain **0**, workers **1**, and no assertions were weakened, deleted or skipped.

| Check | Actual result | Output |
| --- | --- | --- |
| Fresh-clone README native setup | Lockfile install, .env.example privately filled, new local dev/test DBs, migrations 001..006 on both and dev seed passed at baseline. Corrected lockfile then reinstalled with npm ci; migration/product code unchanged | [Baseline setup](../evidence/final06-candidate-setup-20261205.txt), [corrected setup/build/Node output](../evidence/final06-corrected-setup-20261205.txt) |
| Full API/DB suite | 380 passed, 0 failed, 0 skipped; 16 files | [Output](../evidence/final06-corrected-api-20261205.txt), JSON sibling |
| Build + Node checks | Client production build passed; 24 Node production/deploy/helper checks passed, 0 failed/skipped | [Output](../evidence/final06-corrected-setup-20261205.txt) |
| First corrected Vite browser attempt | **23 passed, 1 failed**: worker exited unexpectedly with Windows code 3221226505 before E2E-15 (0 ms); no product assertion failure was reported | [Preserved output](../evidence/final06-corrected-vite-20261205.txt), JSON sibling |
| Worker-exit investigation | Exact unchanged E2E-15 alone passed 1/1. Native worker-exit root cause remains unconfirmed; not called a fixed product defect | [Diagnostic output](../evidence/final06-corrected-vite-diagnostic-20261205.txt), JSON sibling |
| Corrected Vite full confirmation | 24 passed, 0 failed/skipped; retries=0, report flaky=0 for this attempt. Earlier failed attempt remains disclosed | [Output](../evidence/final06-corrected-vite-confirm-20261205.txt), JSON sibling |
| Express production-build browser run | 24 passed, 0 failed/skipped, retries=0; no Vite fallback | [Output](../evidence/final06-corrected-production-20261205.txt), JSON sibling |
| Actual Docker Compose build/start | Docker 29.2.1, isolated project on localhost:35514; build, migration container and app/db health passed; corrected runtime contains cross-spawn 7.1.2; no second seed on rebuild | [Corrected output](../evidence/final06-corrected-compose-20261205.txt), [initial fresh volume/seed](../evidence/final06-candidate-compose-20261205.txt) |
| Local real app-container restart | Own ticket 356f970c-1db3-481c-9d41-12c9aff36a4c stayed COMPLETED; same full ticket and JOINED/CALLED/COMPLETED events read by new owner session after actual restart; same runtime image before/after. Earlier baseline ticket also retained across corrected-image rebuild without reseed | [Before/after JSON](../evidence/final06-corrected-compose-persistence-20261205.json), [command/output](../evidence/final06-corrected-compose-20261205.txt) |
| AC-73 local production measurement | 100 tickets, 20 concurrent, 40 warm-up + 500 measured requests per endpoint; queues p95 11.93 ms; own entries p95 31.83 ms; both <=1000 ms | [Output](../evidence/final06-corrected-ac73-20261205.txt), JSON sibling |
| Scoped secrets/configuration checks | Gitleaks exact exported tracked tree: no leaks, exit 0; git ls-files contains no private .env. Docker context excludes env/local credentials; production image DB/auth/login exercised. Additional private-input-value scan before push | [Scan output](../evidence/final06-corrected-secrets-20261205.txt), JSON sibling |

AC-73 environment: Windows_NT 10.0.26300 x64, AMD Ryzen 5 7535HS with Radeon Graphics, Node v24.14.0, PostgreSQL 18.1, 15.32 GB RAM. API and DB local; Docker Desktop also running. This is **not** a Cloud Run latency or durability result.

New screenshots are source/run-qualified in final06-candidate-vite-screenshots and final06-corrected-*-screenshots directories. Historical tracked screenshot paths are restored; no old image or run is overwritten. Loading/error response fixtures remain simulated UX evidence even when the app is a production build. Developer automated checks are not human manual audits or independent UAT.

## API report-derived suite inventory

| Existing test file | Passed / total |
| --- | --- |
| controlled-fifo.test.js | 1 / 1 |
| f01-auth.test.js | 40 / 40 |
| f02-join.test.js | 45 / 45 |
| f03-host.test.js | 21 / 21 |
| f04-cancel.test.js | 18 / 18 |
| f05-seating.test.js | 37 / 37 |
| f05-tables.test.js | 31 / 31 |
| f06-queues.test.js | 16 / 16 |
| f07a-history.test.js | 22 / 22 |
| f07b-history.test.js | 42 / 42 |
| f08-summary.test.js | 29 / 29 |
| f09-payload.test.js | 11 / 11 |
| final05-demo-prep.test.js | 20 / 20 |
| infra.test.js | 11 / 11 |
| l7-activation.test.js | 10 / 10 |
| l7-party-limit.test.js | 26 / 26 |

## Remaining release and acceptance gates

1. Peer review this bounded dependency correction and evidence; integrate into sprint-3-staging and verify same-source CI. Do not release the older vulnerable lockfile merely because its business tests passed. Later product changes require affected regression again.
2. #135 was closed with limitations, not AC-74/75 PASS: original manual K-02..13 and K-01 retests lack confirmed tester/browser/build metadata; only the separate setup-assisted Customer K-01 observation is source-qualified. AC-75 has images but no complete peer/deployed audit. Keep these INCOMPLETE until actual evidence exists. Do not retroactively borrow this run's browser metadata for a human's older observation.
3. Production still describes the earlier deployed release until a separately authorized main merge/pipeline deployment occurs. The local restart here does not establish Cloud Run persistence; record actual main/source/image/revision/traffic, authorized cloud smoke/persistence and reviewed production demo-prep in #138.
4. For production fixtures: dry-run -> scoped authorized apply -> explicit --verify -> separate occupancy/readiness checks. Existing users/password hashes, tickets, events and occupied tables must be preserved. No full production seed. UAT 11/12 stay BLOCKED until actual production preparation is verified.
5. HairRoot must actually confirm Final participation, names and slot. The partner starts only after the confirmed deployed identity and start signal, then records real cases/findings/retests and explicit decision. Green CI, old Lab6 acceptance and drafting a message do not replace this.
6. Full final PDF, authentic contributions, video on the assessed version, later immutable tag/access checks and authorized submission remain separate. The final matrix stays INCOMPLETE where release/independent/manual evidence is missing; these scoped candidate results do not certify every final requirement.

One retained failed Windows worker attempt remains a verification limitation; a diagnostic pass plus a full successful rerun is reported, not hidden as a first-attempt success. No main merge, GCP operation, release tag, partner message or course submission was performed.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-05 | Actual integrated baseline, failed dependency audit, scoped correction, repeated verification and retained native worker exit; release/independent/manual gates remain explicit |
