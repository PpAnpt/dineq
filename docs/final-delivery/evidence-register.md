# Final evidence register — drafting index

Status: v0.2, 4 December 2026. Part of #139. This indexes real candidate evidence and explicitly missing final evidence; it does not certify the final product. Pair with the [report outline](report-outline.md) and [final matrix scaffold](final-verification-matrix.md).

## Existing evidence candidates

| ID | Actual source / scope | Location / use |
| --- | --- | --- |
| H-01 | Sprint 2 F-05; local API 257 passed and browser 10 passed at `1a3d66dfa57e47df1999c215f24e26ef1577419f` | [API output](../evidence/f05-final.txt), [browser output](../evidence/f05-ui-green.txt), [AC ledger](../evidence/f05-verification.md); historical process/domain example, not final regression |
| H-02 | Sprint 3 F-08; local API 360 passed and browser 19 passed at `6fba86b26c70a4e97e73c1cccc6cd4d77292d00a` | [API output](../evidence/f08-green.txt), [browser output](../evidence/f08-e2e-green.txt); historical process/access example, not final regression |
| H-03 | Final integration planning and reviewed contracts | [#140](https://github.com/PpAnpt/dineq/pull/140), [eight-issue plan](implementation-plan.md), [dated baseline audit](scope-and-contract-audit.md) |
| H-04 | F-07b/F-08 implementation and substantive reviews | [#141](https://github.com/PpAnpt/dineq/pull/141), [#142](https://github.com/PpAnpt/dineq/pull/142); merged into sprint-3-staging, not proof of Final deployment |
| H-05 | Production Host deep-link defect and fix | [#144](https://github.com/PpAnpt/dineq/pull/144), [RED](../evidence/spa-fallback-red.txt), [GREEN](../evidence/spa-fallback-green.txt); production-mode Express/built-SPA checks, not Cloud Run traffic |
| H-06 | UI image/state candidates from #143 | [screen-state matrix](ac75-screen-state-matrix.md), [visual direction](ui-direction.md); distinguish real seeded success from held/faked loading/errors; AC-75 not certified by this index |
| W-01 | K-01 focus/outline fix integrated through #145 at `9f82fd14af183f83f93ca6ab237b972fa757c5b8`; complete manual AC-74 gate still open | [#145](https://github.com/PpAnpt/dineq/pull/145), [merged checklist v0.7](../sprints/sprint-3/ac74-keyboard-checklist.md); preserve the distinct reported runs, automated results and remaining manual metadata gaps before PDF export |
| M-01 | New Customer K-01 observation, Siwarak Chatvichai; 3 Dec 2026 13:15:16 Asia/Bangkok; Chromium 158.0.8127.18; local production source `73e2fce134cb83ee4836a865809bf5b6e968b87d` | [record](../evidence/ac74-customer-user-2026-12-03.json), [image](../evidence/ac74-customer-user-2026-12-03.png). Credentials prefilled; user submitted with keyboard and confirmed the brown heading outline. Covers that observation only, not manual credential entry, Host or all AC-74 rows. Source belongs to #145, not yet the final release |

H/W/M IDs are registry IDs, not proof that a final gate has passed. Do not replace earlier source headers or screenshot dates with a later integration SHA.

## Two process chains from different sprints

| Chain | Requirement/contract -> tests/code -> review/integration | Export requirements |
| --- | --- | --- |
| Sprint 2 F-05 | [#81](https://github.com/PpAnpt/dineq/issues/81), reviewed contract [#104](https://github.com/PpAnpt/dineq/pull/104), implementation/review [#107](https://github.com/PpAnpt/dineq/pull/107), [RED](../evidence/f05-red.txt) -> H-01 GREEN. PR #107 merged at `c874e1565ff14a32b173a04bb136c8136d7b70a4` | Include actual branch/authors/review findings and fixes, dates, release ancestry and final version linkage. Do not infer issue closure from a merge alone |
| Sprint 3 F-08 | [#134](https://github.com/PpAnpt/dineq/issues/134), contract [#140](https://github.com/PpAnpt/dineq/pull/140), [test/RED](../evidence/f08-red.txt) -> H-02 GREEN, substantive review [#142](https://github.com/PpAnpt/dineq/pull/142), merge `a95786c5e390616974ae824eaa74064162bca975` | Test commit `d5dea4c`; API implementation `883bc66`; UI `6fba86b`; unchanged assertions. Include the actual review and final release chain rather than claiming the merge deployed |

## Actual test excerpt candidates

| Type | Actual file/case | Assertions to include with setup | Final execution |
| --- | --- | --- | --- |
| Domain/cross-feature | `server/tests/f05-seating.test.js`, TEST-42 / AC-42: available undersized table rejects; occupied takes precedence | Party 5, capacity-4 table -> 409 INSUFFICIENT_CAPACITY; occupied target -> TABLE_OCCUPIED; snapshot unchanged. Include the relevant fixture/error/snapshot setup so the excerpt is understandable | PENDING FINAL-06; H-01 is historical support only |
| Access | `server/tests/f08-summary.test.js`, TEST-63 / AC-63: Session and Host role precede UUID/resource/query | Anonymous -> 401; Customer -> 403 even for malformed/missing IDs and bad filters; no data-bearing result | PENDING FINAL-06; H-02 is historical support only |

Copy the exact final-source excerpt, not rewritten pseudocode. Include final run counts, full SHA and actual output around these cases. Do not describe an automated browser run as a human audit.

## Required final records still missing

| ID | Required record | Source issue / condition |
| --- | --- | --- |
| F-01 | Immutable accepted main tag/full SHA, deployment revision and image identity | #138; actual reviewed release and verified mapping |
| F-02 | Clean-clone/Docker/config/migration/demo rehearsal and limitations | #136 and #137; record exact environment/commands; never rerun full seed on shared production |
| F-03 | Final-source build/API/DB/browser/CI counts, including production-build journeys | #137 after #135/#136; do not reuse H-01/H-02 counts as final results |
| F-04 | Final NFR measurements/access checks compared with targets; full manual keyboard/UX state audits | #135/#137; identify environment and actual human tester where applicable |
| F-05 | Authorized pipeline release/deploy, smoke and durable ticket/event read-back across restart/redeploy | #138; no production operation performed by this drafting task |
| F-06 | Independent UAT/retests, real tester identities, findings and explicit final acceptance | #138; schedule partner tests to finish by 12 Dec; no developer self-acceptance |
| F-07 | Final defect/debt/DoD, contributions and AI-use reconciliation | #137/#139; keep required unfinished features visible |
| F-08 | Readable rendered PDF, internal pages, actual <=4-minute YouTube video/link/timestamps and access checks | #139; both students together; final submission by 13 Dec 23:59 |

Final replacement is a new source-qualified record, never editing a historical record to look current. Images with mocked errors must say so in captions. Missing final records remain INCOMPLETE in the matrix.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-03 | Index actual historical/process candidates, two real test excerpts, assisted human K-01 observation and unexecuted final gates |
| v0.2 | 2026-12-04 | Record actual #145 integration and link its qualified checklist; retain original evidence source identities and all final INCOMPLETE gates |
