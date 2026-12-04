# Final UAT and release coordination — FINAL-07 / #138

Status: preparation v0.2, 4 December 2026. Owner: Siwarak Chatvichai / BBINGOAL. **No partner contacted, slot booked, production operation, final release or acceptance is claimed.** Initial report drafting under #139 continues separately while waiting for final evidence.

## Partner and timing

| Item | State |
| --- | --- |
| Independent partner | PENDING user confirmation. HairRoot / TH-060_P1 is the historical Lab 6 partner, not an automatically confirmed Final partner |
| Named testers and each person's role | PENDING; do not copy past participation into a new run |
| Contact channel / receipt | PENDING. Historical channel: Discord รอดไหมปี3; no message sent by preparing these documents |
| Proposed first session | 10–11 Dec 2026, exact date/time Asia/Bangkok PENDING joint agreement |
| Retest reserve | By 12 Dec 2026, exact time PENDING; reserve room for fixes/regression/redeploy |
| Submission | 13 Dec 2026, 23:59 Asia/Bangkok; document/video readiness targeted 12 Dec |
| Candidate URL / full SHA / revision / image | PENDING actual reviewed and authorized deployment |
| Credentials | Private handoff only; receipt status PENDING. Never put passwords/cookies in Git, screenshots or chat |

Use the [message draft](partner-message.md) for the user to send. Record the partner's actual acknowledgement and agreed window here later; drafting is not notification. If the proposed dates do not work, agree an earlier alternative rather than silently assuming availability.

## Gates before inviting the partner to start

1. #135 UI/keyboard/UX and #136 safe demo preparation are reviewed; #137 records assembled-candidate regression, build, relevant performance and a real production-build journey. Vite-only browser results are insufficient after the production deep-link defect (#144).
2. Open a release PR `sprint-3-staging` -> `main` only when its candidate is reviewable. A separately authorized merge deploys through the pipeline; this preparation does not authorize it. Preserve merge history and never deploy a deliberately broken test/defect commit.
3. Record exact main/source SHA, workflow run, immutable image digest, Cloud Run revision and traffic identity. `/api/health` alone does not identify the deployed source; do not invent a version endpoint or infer a digest from an image tag.
4. **Required before DQ-UAT-11/12:** #136 must be reviewed/merged and a separately authorized operator must run its reviewed demo-preparation procedure on the actual target production database and retain verification. Confirm T1/T2 with their expected capacities, Bar counter and its assigned Host, actual queue limits and assignments. Without this preparation/verification, cases 11/12 are **BLOCKED**, not optional or PASS. A local GREEN run or script merely existing in the image does not satisfy this gate. Never rerun full seed on production or overwrite existing credentials/history/occupancy; report conflicts instead of changing data to hide them.
5. Authorized smoke/readiness and guarded major-journey checks pass on that release. Agree a quiet test window, identify operator and partner testers and freeze unrelated queue mutations.
6. Send the partner the confirmed identity, accounts privately, [cases](test-cases.md) and [result template](results-template.md). They confirm receipt before testing. Until these gates pass, the message is **schedule/preparation only**, not "start UAT now".

## Version, data and operational rules

- One attempt identifies one agreed deployed release. A deploy during a case interrupts it; preserve the result and agree affected cases to repeat. Never combine PASS results from different releases into one apparent run.
- Each role uses a separate browser profile/context, not another tab sharing the same session. Capture the actual browser/version, tester, time and visible role; do not reuse another person's environment metadata.
- Use `queue.id` from the queue list, not restaurant.id. Record actual entry UUID, ticketNo, partySize/status/timestamps and queue; numbers need not start at 1. Locate entries by ID, not the first card.
- Before any Host Call Next, verify that the expected next WAITING and all unresolved CALLED entries belong to this attempt. If unrelated entries block FIFO, STOP/BLOCKED and coordinate; do not call, complete, no-show or seat them.
- DQ-UAT-04C's temporary Q_MAIN closure is allowed only in the jointly agreed quiet window, with its queue ID, operator, initial OPEN state and time recorded. Reopen Q_MAIN and record/confirm OPEN before starting any other case. If restoration fails, stop other mutating cases and record BLOCKED with the actual remaining state; do not silently leave the shared queue closed.
- For table operations, check the table's current occupiedEntryId belongs to this attempt. Never release another user's occupancy. End only owned test entries through valid product actions and preserve their events/history.
- The optional application restart/redeploy checkpoint needs a separately authorized operation on the same DB with immutable image/source evidence. Browser Refresh is not proof of an application restart. No database restart, reset or reseed is needed.
- Release approval, shared-data operations, restart/redeploy and tagging have separate scopes. No IAM/billing change is part of this issue.

## Findings, retest and independent decision

Partner records expected versus actual, evidence, tester and exact release for every step; use PASS/FAIL/BLOCKED/NOT EXECUTED honestly. A blocked setup is not automatically a product defect. Keep failures and subsequent attempts; do not edit screenshots/JSON to match expectations.

For a defect: partner reports impact, reproduction, before/after state, source/revision and evidence. DineQ records severity and triage, fixes on a bounded test-first branch, obtains peer review and same-head CI/regression, then obtains separate release/deploy authorization. Retest the affected case plus its dependencies on the new confirmed release.

Only the independent team gives the explicit final decision: Accepted / Accepted with limitations / Not Accepted, with decision-maker, date, exact release/revision and stated limitations. Developer review, manual K-01 observation and green CI are not independent acceptance. No need to manufacture a bug if no mismatch is observed.

## Current work split and integration order

- PpAnpt owns active #135 and #136; BBINGOAL does not duplicate their UI/demo implementation.
- #145 was merged into `sprint-3-staging` at `9f82fd14af183f83f93ca6ab237b972fa757c5b8`. This preparation branch has merged that base with both AI-log histories retained; it is not a main release or deployment.
- #146 also merges that staging base, preserves both AI-log additions and requires fresh CI/review before owner integration. It is a report outline, not the final report or permission to deploy. If #146 lands before this PR, merge its new staging base here too before final integration.
- BBINGOAL prepares #138 coordination/cases and keeps #139 draft evidence qualifications. #137 and final execution wait for their real gates; none of these issues is Done from this preparation.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-04 | Initial scheduling/release/data/acceptance gates; no actual contact, booking, production operation or UAT result |
| v0.2 | 2026-12-04 | PR #147 review: require actual reviewed/authorized demo preparation before cases 11/12 or BLOCKED, make quiet-window closure/restoration explicit, and record #145 staging integration; no execution or partner confirmation invented |
