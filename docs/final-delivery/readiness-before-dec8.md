# Final readiness before recording on 8 December

Version 0.1, 4 December 2026. Student-requested working target; the official deadline remains **13 Dec 2026, 23:59 Asia/Bangkok**. This plan updates timing, not contracts or acceptance criteria. No partner booking, final PASS, cloud action or recording is claimed.

## Critical path and current handoff

| Window (Asia/Bangkok) | Work / coordination | Required exit evidence | State at preparation |
| --- | --- | --- | --- |
| 4 Dec | BBINGOAL prepares #138 UAT packet, accelerated schedule and #139 recording run sheet; students send/confirm partner appointment | Partner response, named testers and agreed quiet window | Packet merged in #147; partner response PENDING; message is a draft |
| 4–5 Dec | PpAnpt completes #135 keyboard/UX audit and opens #136 demo-prep PR; BBINGOAL reviews when requested | Same-head CI, substantive review, remaining manual/simulated checks disclosed | #135/#136 still open; no duplicate implementation by BBINGOAL |
| 5 Dec, after #135/#136 | Student who claims #137 verifies the assembled candidate: clean reproduction, real DB tests, browser journeys against production build, AC-73 and secrets/config review | Exact source SHA, commands/environment, counts, p95/sample/concurrency and evidence files | PENDING; earlier 360 API / 24 browser CI is historical baseline, not final acceptance |
| 5–6 Dec, after regression and approval | Reviewed release PR to main; separately authorized pipeline deployment, reviewed insert-only demo preparation, smoke and persistence checks | Main SHA, workflow, digest, revision/traffic, fixture verification and actual outputs | PENDING; no release merge/cloud operation authorized by this document |
| 5–6 Dec, agreed partner slot | Independent team executes the 15-case packet on confirmed deployed release | Actual per-case results, evidence, tester/browser/time; findings and fixture-restoration ledger | PENDING partner agreement and all release gates |
| 7 Dec | Triage/fix with tests/review/regression; separately authorized redeploy if needed; independent affected retests and explicit decision | Decision-maker/date/release and Accepted / Accepted with limitations / Not Accepted; immutable result history | PENDING; no promise that all cases pass |
| 8 Dec | Both students record the actual accepted product, <=4 minutes, using the run sheet | Real footage, exact assessed version, viewable YouTube URL and actual timestamps | Recording target only |
| After recording, before 13 Dec 23:59 | Finish/render/read PDF A–E, embed documents/results, verify video/repo/app access and both students review | Submission package and authorized submission | Still required; recording does not finish the PDF automatically |

Windows overlap only where independent: report drafting and video rehearsal can proceed while release/partner gates are pending. Final regression results must be refreshed if code changes afterward. Do not wait for partner availability to prepare files, but do not substitute internal QA for their execution.

## Start-of-session handoff

Fill this from actual outputs before telling testers to begin. A missing required item blocks the affected case, even on 7 December.

| Field | Value / evidence |
| --- | --- |
| Candidate full main SHA / tag | PENDING |
| Release PR + reviewer + authorization | PENDING |
| Deploy workflow/run | PENDING |
| Immutable image digest | PENDING |
| Serving Cloud Run revision + traffic verification | PENDING |
| URL | PENDING confirmation for this release |
| #137 regression / clean reproduction / AC-73 | PENDING |
| #136 production demo-prep operator/time/output | PENDING; required for UAT-11/12 |
| Smoke + persistence evidence | PENDING |
| Partner team, testers, browser versions | PENDING actual confirmation |
| Agreed quiet window + operator + private account receipt | PENDING |
| Main/Bar IDs, actual limits, T1/T2 capacities/occupancy | PENDING actual read-back |
| Start authorization / partner acknowledgement | PENDING |

Use [coordination](uat/coordination.md), [cases](uat/test-cases.md) and [results](uat/results-template.md). Restore the Main queue OPEN before other cases; stop if another user's ticket or occupancy would be affected. No full reseed, deletion, invented identity or repaired evidence.

## If the schedule slips

Record the actual blocker and tell the students before the next dependent activity. Keep failed/blocked results. If independent acceptance is not complete by 7 Dec, the 8 Dec session can rehearse or record accurately qualified footage; it must not claim an accepted Final release. Any material later fix needs appropriate regression/retest and updated footage/version references. No deadline creates permission to skip review, deploy without authorization or sign for the partner.

## Work boundaries

Eight issues stay unchanged. PpAnpt owns #135/#136; BBINGOAL owns preparation under #138/#139. #137 is claimed by BBINGOAL (see #149); preliminary checks are in progress and must be repeated on the assembled candidate. No extra feature work or UI redesign is added here. Scheduling a partner requires the students to actually contact them; creating this file is not notification.
