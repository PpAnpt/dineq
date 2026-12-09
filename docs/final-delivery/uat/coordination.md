# Final UAT and release coordination — FINAL-07 / #138

Status: release-readiness v0.5, 9 December 2026. Owner: Siwarak Chatvichai / BBINGOAL. The partner's 7 December partial automated report was received; [Final release and authorized production fixture preparation are now recorded](../release-05768a3.md). **No independent retest/acceptance on the new release or booked new slot is claimed.** Report drafting under #139 continues while awaiting that evidence.

## Partner and timing

| Item | State |
| --- | --- |
| Independent partner | HairRoot / TH-060_P1 supplied the 7 December live automated run; new-revision independent retest and final decision remain pending |
| Named testers and each person's role | Tithinan Sobking requested the supplied automated run; that report explicitly does not confirm independent human execution. Record actual roles for the new retest, without copying past participation |
| Contact channel / receipt | PENDING. Historical channel: Discord รอดไหมปี3; no message sent by preparing these documents |
| Proposed first session | Historical 5–6 December proposal expired; received partial results from 7 December, approximately 22:15–22:23 ICT. New confirmed-revision slot remains pending |
| Retest reserve | New time requires agreement before submission; no invented appointment or backdated 7 December completion |
| Submission | 13 Dec 2026, 23:59 Asia/Bangkok; student target: accepted recording candidate by 7 Dec; record together on 8 Dec; PDF/access checks remain required |
| Candidate URL / full SHA / revision / image | Deployed main `05768a33b5b4d29cf0999229f934984845e00e00`, revision `s21271a0d-00009-6dt`, 100% traffic; immutable image and URL in [release evidence](../release-05768a3.md) |
| Credentials | Private handoff only. Prior report authenticated C1–C4/H1/H2; H3 login now verified internally using the existing demo secret. New partner receipt remains to be confirmed; never put passwords/cookies in Git, screenshots or chat |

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

- #135 closed with disclosed manual/UX limitations; #136 code/docs merged through #150. Neither closure records a production run or full AC-74/75 PASS.
- #145, #146 and #147 are merged into `sprint-3-staging`; latest observed integration is `940486f517217921db20d9463c3c7f1b5b24123b`. Their merged preparation/outline is not a main release, deployment or completed UAT.
- BBINGOAL owns #137 candidate regression and #138/#139 preparation. [Integrated candidate report](../candidate-verification.md) records the scoped cross-spawn correction and local automated checks; peer integration/release/deployment and independent acceptance are still required. No HairRoot participation/slot is confirmed by this update.

## Accelerated student target

The student requested completion before recording on **8 Dec 2026**. Follow the [accelerated readiness plan](../readiness-before-dec8.md): first independent session 5–6 Dec, fixes/retest/decision by 7 Dec. These are proposed working dates, not partner availability or an altered course deadline. Preserve every release/data/independence gate above. If a gate or partner slot is unavailable, report the actual blocker and adjust the recording plan; do not backdate acceptance or treat internal rehearsal as independent UAT.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-04 | Initial scheduling/release/data/acceptance gates; no actual contact, booking, production operation or UAT result |
| v0.2 | 2026-12-04 | PR #147 review: require actual reviewed/authorized demo preparation before cases 11/12 or BLOCKED, make quiet-window closure/restoration explicit, and record #145 staging integration; no execution or partner confirmation invented |
| v0.3 | 2026-12-04 | Student moved recording to 8 Dec: propose UAT 5–6 Dec and fixes/retest by 7 Dec; record actual #146/#147 integration, keep contact/slot/execution unconfirmed |
| v0.4 | 2026-12-05 | Record #135 disclosed closure and #150 integration; link corrected candidate regression while keeping real production/partner gates pending |
| v0.5 | 2026-12-09 | Receive the prior partial HairRoot result; record explicitly authorized #152 release, actual image/revision/traffic, insert-only fixture prep and 24 internal read-only smoke checks; leave partner retest, restart and acceptance open |
