# DineQ Final Delivery — agreed eight-issue implementation plan

Group TH-007_P9 · CPE334 Theme 9 · Siwarak Chatvichai (BBINGOAL) and Anapat Banjerdsilp (PpAnpt).

Agreed by the student on 2 December 2026. Final submission deadline: **13 December 2026, 23:59 Asia/Bangkok**. This plan is for the Final Project Delivery, not a replacement of the already assessed Sprint 1, Lab 5/6 or Deliverable 2/Lab 7 records.

**Updated student working target (4 Dec):** complete the recording candidate and independent UAT/retests by 7 Dec, then record on 8 Dec. The [accelerated readiness plan](readiness-before-dec8.md) supersedes future working dates below; historical targets remain visible. The official 13 Dec deadline and completion gates are unchanged. Partner availability is not yet confirmed.

## 1. Eight issues and completion evidence

| Issue | Scope | Required output | Working target |
| --- | --- | --- | --- |
| [FINAL-01 / #132](https://github.com/PpAnpt/dineq/issues/132) | Scope, baseline and implementation-ready contracts | Whole-product gap audit, F-07b/F-08 contract/STS clarifications, rotating workflow and reviewed plan | 2–3 Dec |
| [FINAL-02 / #133](https://github.com/PpAnpt/dineq/issues/133) | F-07b Host history and ticket events | AC-58/59 API/UI, permissions, boundary/order checks and recorded RED/GREEN/regression | 3–8 Dec |
| [FINAL-03 / #134](https://github.com/PpAnpt/dineq/issues/134) | F-08 summary reports | AC-60..64 exact DB totals/date filters, Host-only report and recorded verification | 6–9 Dec; no later than the agreed 10 Dec target |
| [FINAL-04 / #135](https://github.com/PpAnpt/dineq/issues/135) | UI refresh and keyboard/UX | Bounded visual refresh, responsive layouts, actual AC-74/75 checklist and captures | Visual work by 7–8 Dec; audit by 10 Dec |
| [FINAL-05 / #136](https://github.com/PpAnpt/dineq/issues/136) | Demo data and deployment readiness | Reviewed/rehearsed insert-only demo preparation, config/README/Docker/migration readiness | 5–9 Dec |
| [FINAL-06 / #137](https://github.com/PpAnpt/dineq/issues/137) | Final regression, clean reproduction and performance | Final-source API/DB/E2E/build results, clean-clone setup, AC-73 measurements | 9–10 Dec; repeat affected verification after fixes |
| [FINAL-07 / #138](https://github.com/PpAnpt/dineq/issues/138) | Deploy, persistence and independent acceptance | Reviewed candidate, authorized pipeline deploy, post-deploy/persistence, partner UAT/retest, accepted final identity | Candidate 10–11 Dec; retest by 12 Dec |
| [FINAL-08 / #139](https://github.com/PpAnpt/dineq/issues/139) | Documentation and submission package | Complete self-contained PDF A–E, required YouTube video/link/timestamps and access checks | Draft now; ready 12 Dec; submit by 13 Dec 23:59 |

There are **exactly eight issues**. No permanent student-to-feature allocation exists. Video remains a required checklist item of FINAL-08; there is no standalone video issue.

## 2. Rotating ownership and Kanban

Board: [DineQ Project #4](https://github.com/users/PpAnpt/projects/4).

- Todo: not started. A student claims one issue when starting it; the other becomes its reviewer.
- In Progress: a bounded branch/worktree exists and implementation or the issue's document work is active.
- In Review: the required output is concrete, checks/evidence are attached and the teammate's review is requested.
- Done: acceptance checks are met and the reviewed PR is merged. A document-only scope issue does not claim the features it describes are implemented.

Either student may take the next ready issue. Do not start a duplicate branch while the other is editing the same pages, services or evidence files. Shared-file integration is coordinated; merge the latest base into a feature branch without rebase or force-push and retain both students' log rows.

Older issue/board states are historical. Do not reopen completed Sprint 2 work simply to manufacture Final work, and do not mark new Final checks passed from old evidence. Approved but unmerged PR #116 (post-deploy helper) and Lab 6 ledger PR #67 are separate carry-over decisions, not ninth/tenth Final issues.

## 3. Branch and review workflow

1. `sprint-3-staging` is the Final integration branch, initially created from current `main` (`f3e7c637457dd4f1f78e9bfabda513359fbcb538`).
2. FINAL-01 carries the newer, already reviewed `sprint-2-staging` test/document history (`e769e029695ff10caf415a84a3b9b72ee647f548`) into the new integration branch through its own PR. This preserves assessed history and does not deploy anything.
3. For each subsequent issue: fetch/pull `sprint-3-staging`, create a separate feature/fix/docs branch and worktree, install from the lockfile and make small conventional commits. Default agent branch prefix is `codex/`; students may use the team's existing feature/docs naming.
4. Contract/specification changes are committed and reviewed before the affected tests/implementation. Business-rule work follows tests -> intended RED -> separate evidence commit -> implementation -> GREEN/regression -> separate evidence commit. Supplemental tests of already implemented behavior are labelled supplemental, not invented RED evidence.
5. PR target is **sprint-3-staging**, with the other student requested as reviewer and the Final issue linked. CI must run on that head and the reviewer must assess substantive behavior, not merely the green icon. Branch-protection enforcement must be checked by the maintainer; a configured trigger alone is not proof a required check is enforced.
6. Only the reviewed release PR targets **main**. Its merge triggers Cloud Run deployment and requires separate explicit authorization. No agent auto-merge, tag or production operation is implied by this planning task.

Do not use the preserved `staging`, `sprint-1-staging`, `lab6-staging` or Sprint 2 release tags as the destination for new Final implementation. Do not rewrite submitted tags/history.

## 4. Dependencies and release timing

- FINAL-01 review/merge establishes the clarified contracts before FINAL-02/03 tests start. The students may then alternate or work on different ready issues without overlapping files.
- FINAL-04 may establish shared CSS/layout while APIs are built; finish its new-screen audit after FINAL-02/03. Cosmetic changes must preserve permissions and domain behavior. New fields, routes or business rules need a reviewed contract revision first.
- FINAL-05 prepares synthetic demo data and setup; do not rerun the existing full seed on production because it overwrites demo password hashes. The old D2 decision not to provision tables/second queue is a disclosed earlier limitation, not automatic permission to provision now.
- FINAL-06 verifies the assembled candidate after feature/UI changes. AC-73 uses the defined 100-ticket/20-concurrent-request target and records the actual environment. A local number is not a Cloud Run measurement.
- FINAL-07 starts partner scheduling early. Deploy a reviewed candidate before external UAT; if findings require a fix, repeat regression/deploy and affected UAT on the new version. Final acceptance/tagging follows those checks; opening a release PR is not deployment permission.
- FINAL-08 builds the document skeleton in parallel, then inserts final evidence, accepted version and video timestamps. Target 12 Dec readiness and reserve 13 Dec for access checks/submission, not a major new workflow.

## 5. Final submission requirements

| PDF part | Points | Evidence to embed |
| --- | --- | --- |
| A | 35 | Complete feature table, major journeys, persisted-data retrieval, rule rejection and backend access checks |
| B | 15 | Three-sprint history, two reviewed Issue/PR chains from different sprints, both contributions and AI-use |
| C | 20 | Full final SRS/features/SDS/contracts/AC/STS within the PDF, requirement-to-test/result/final-version matrix |
| D | 20 | Final build/test/CI counts and two actual test excerpts, independent UAT/retests, defect/debt/DoD, Docker/setup/deploy/persistence |
| E | 10 | Viewable YouTube reference, actual final release and short timestamp index |

Front matter identifies both students/IDs, Theme 9/context, one repository, immutable submitted tag/SHA, deployed URL/version and a page-based navigation table. Detailed documents appear inside the same PDF, with internal page references. There is no fixed page limit. Real passwords, tokens and production secrets never appear in Git, the PDF, captures or logs.

The supplied brief is inconsistent: section 2 allows at most 10 minutes, detailed section 3.5 says **maximum 4 minutes**. Target **at most 4 minutes** unless an official clarification changes it. Both students present together on the actual final running product, not separate video-conference presentations. Upload a YouTube link viewable by those with the link. Removing the separate video issue does not waive this deliverable.

Source documents supplied by the student: `project_final_delivery_v1.md` and `project_final_delivery_v1.pdf` (read-only course requirements; local absolute paths are not required by a clean clone). Requirement summary and interpretation are recorded here; do not claim an instructor clarification was received.

## 6. Completion rules

- Earlier 289-case API / 15-journey browser runs and local AC-73 measurements are history, not final PASS automatically.
- Every final PASS has actual output, an exact source SHA and the relevant environment/release. FAIL/SKIPPED/INCOMPLETE are explicit; an unfinished required feature is not renamed technical debt.
- Independent acceptance comes from the partner testers, with names, expected/actual and release identity. Developer self-checks or the other developer's PR review do not replace it.
- Keep deployment/repository available through grading. Later fixes do not silently replace the submitted immutable version.

## Revision History

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-02 | Student-approved eight-issue plan, rotating ownership, separate integration/review workflow and bundled video checklist |

| v0.2 | 2026-12-04 | Add student-requested pre-8-Dec readiness schedule; retain original target history, eight issues, peer review and independent/release gates |
