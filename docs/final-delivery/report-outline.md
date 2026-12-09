# Final PDF source outline — TH-007_P9

Status: initial structure for FINAL-08 / #139, 3 December 2026. **Not a submission-ready report.** Final release identity, verification, independent acceptance, rendered PDF pages and the video remain incomplete. This draft does not close #139.

Source brief: student-supplied `project_final_delivery_v1.md` / PDF, sections 2–5. Follow the [approved eight-issue plan](implementation-plan.md). Keep all assessed documents and selected evidence inside one PDF; repository links alone do not replace them. There is no fixed page limit.

## Front matter and navigation

| Field | Content |
| --- | --- |
| Team / theme | TH-007_P9; Theme 9, restaurant queue and service management; DineQ |
| Student 1 | Anapat Banjerdsilp — 67070501049 — PpAnpt |
| Student 2 | Siwarak Chatvichai — 67070501086 — BBINGOAL |
| Repository | https://github.com/PpAnpt/dineq |
| Immutable assessed tag and full SHA | PENDING final accepted release; do not substitute the previous Sprint 2 tag |
| Deployed URL / revision / image identity | PENDING final release verification |
| Submission | One PDF and viewable YouTube link; LEB2, 13 Dec 2026 23:59 Asia/Bangkok |

Generate the contents table after rendering: Part A–E, appendices and evidence IDs mapped to real PDF pages. Do not invent page numbers in this draft. Repeat only internal page references where an item appears in several rubric parts.

## Part A — final working product (35 points)

1. Complete F-01..F-09 / Lab 7 change completion table: required behavior, implemented scope, final verification and any unfinished requirement.
2. Captioned major journeys spanning all three sprints: Customer join/read-back; Host FIFO and Complete/Seat/Release; Cancel/No-show; multiple queues/open-close; Customer/Host history, events and summary reports.
3. Each demonstration records role, starting conditions, steps, expected/actual, AC IDs, source/revision and an internal evidence/page reference.
4. Include durable read-back after the specified restart/redeploy, a meaningful rejected domain rule and real backend unauthenticated/forbidden/cross-owner checks. A hidden button or a screenshot alone does not prove access control or durability.

Pending sources: FINAL-05 demo rehearsal, FINAL-06 regression and FINAL-07 deployed/independent results. Existing local images are source-qualified candidates, not final deployed evidence.

## Part B — engineering process and both contributions (15 points)

1. Three-sprint release/history table: scope change, Issue/branch/PR, author, substantive reviewer, integration SHA, release/tag/deployment and dates.
2. Two selected chains from **different sprints**, with actual contract -> test/RED -> code/GREEN -> peer review -> integration -> release links. Proposed samples: Sprint 2 F-05 (#81, #104, #107), Sprint 3 F-08 (#134, #140, #142). See the [evidence register](evidence-register.md).
3. One contribution table for Anapat and Siwarak, linked to actual changes, tests, reviews and participation; do not infer who ran a test merely from who owns a branch.
4. One brief AI-use declaration consistent with [the project log](../ai-use-log.md). Put detailed contributions/limitations once, then reference their PDF pages.

## Part C — requirements and verification traceability (20 points)

Include the complete released versions of the following inside appendices of the same PDF:

- [SRS](../srs.md), [feature inventory](../features.md), [System SDS](../system-sds.md), approved change/revision history.
- Every F-01..F-09 feature contract with AC/STS, Sprint 1 test specification and the approved Lab 7 rule change; retain the exact source versions used.
- [Final verification matrix scaffold](final-verification-matrix.md): all 16 FR, 12 BR and 7 NFR, planned target, actual file/test or measurement, final result and full release identity. Expand aggregate references into actual cases before submission.

Compare measurable NFR results against their specified targets. Unknown or unexecuted final checks remain INCOMPLETE; historical local PASS never silently becomes final PASS. Resolve the FR-12 broad-settings interpretation explicitly rather than removing baseline scope.

## Part D — final QA and Product DoD (20 points)

1. Final-source build/API/DB/browser/CI results: exact commands, environment, full SHA and passed/failed/skipped counts; include production-build browser verification, not only Vite.
2. Two short **actual** automated test excerpts with relevant setup/assertions and execution: one domain/cross-feature rule and one backend access restriction. Candidate cases are indexed in the register; attach a final run before presenting them as final verification.
3. Independent UAT and affected retests: tester, date, expected/actual, findings, release/revision and explicit acceptance. Developer checks and this draft do not replace independent acceptance.
4. Defect register: severity, observed behavior, fix and retest identities, remaining blockers. Include the production deep-link defect fixed by #144 and the K-01 focus/outline finding tracked in #145, with their actual evidence/status. Disclose [INFRA-20261207](incidents/INFRA-20261207-cloudsql.md) separately as an infrastructure availability incident: paused Cloud SQL, team-initiated portal resume and timestamped recovery; pause actor/time/policy and original Console screenshots are not yet established here.
5. Reproduction: clean-clone/Docker/setup/environment-variable examples, migration/seed/demo preparation, build/run/test and authorized pipeline deployment procedure. Keep real credentials outside Git/PDF.
6. Product DoD: required behavior, tests, review/integration, independent acceptance, deployed persistence, current documents/configuration. Debt includes its impact and next action; unfinished required work is not renamed debt.

Use current [README](../../README.md) and [known limitations](../known-limitations.md) after FINAL-05/06/07 reconciliation. Preserve earlier failure history and qualify manual, automated and simulated-response evidence separately.

## Part E — actual final product video (10 points)

Student recording target: **8 Dec 2026**, following independent UAT/retests by 7 Dec if the release gates and partner slot are met. Use the [rehearsal/run sheet](video-run-sheet.md) and [accelerated readiness plan](readiness-before-dec8.md). No footage, acceptance or deployed Final identity is claimed by this schedule.

The brief conflicts: section 2 says <=10 minutes, section 3.5 says maximum 4 minutes. Target **<=4 minutes** unless an official clarification changes that. Both students present together on screen; not separate video-call presentations. Show the actual final running product, not just slides.

| Proposed time | Content |
| --- | --- |
| 00:00–00:15 | Both students, team/theme, assessed deployed version |
| 00:15–01:05 | Join -> FIFO service/Seat -> owner persisted read-back |
| 01:05–01:45 | Cancel/No-show, table Release, multiple queues/open-close |
| 01:45–02:20 | History/events and summary period/current-status explanation |
| 02:20–02:55 | Meaningful rule rejection and actual forbidden backend request |
| 02:55–03:30 | Read retained results; refer to genuine persistence evidence |
| 03:30–03:50 | Completion, real remaining limitations, both students closing |
| 03:50–04:00 | Buffer; trim rather than exceed the maximum |

This is a proposed storyboard, not recorded footage or real timestamps. Replace with the actual YouTube title, accessible link, assessed version and timestamp index after recording. Test viewing permissions using an account outside the authors' accounts.

## Appendix / packaging gates

- Full engineering documents and readable logs/test excerpts/images are embedded, with internal page navigation.
- Every final PASS is linked to an actual run on the assessed version; versions and image/revision mappings are verified.
- Independent acceptance, remaining findings and Product DoD are explicit.
- Final PDF pages are rendered/inspected; no cropped tables or unreadable screenshots.
- Final main/tag/application/YouTube access is checked; retain the deployment/repository through grading.
- Both students review the final PDF and video before the authorized LEB2 submission. No submission, tag or deployment is authorized by this draft.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-03 | Initial A–E/appendix/video structure and evidence gates; no final PDF/result claim |
| v0.2 | 2026-12-04 | Link accelerated pre-8-Dec readiness and a concrete <=4-minute recording run sheet; no final result or recording claim |
