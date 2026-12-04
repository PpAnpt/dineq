# DineQ Final UAT — proposed execution cases

Version 0.2, 4 December 2026. Part of #138. **All cases and substeps are NOT EXECUTED.** Partner, actual version, account receipt and session times are unconfirmed. This packet is for review/preparation, not permission to run the current shared service.

## Source and scope changes

Reuse DineQ's reviewed [Lab 6 cases](https://github.com/PpAnpt/dineq/blob/d67b3035ecf8d638147ac888d541fd69098f6e48/docs/labs/lab-06/uat-cases.md) (v0.2; original case content approved in #54). That file is retained on the historical `lab6-staging` branch and is not present in the current Final integration checkout. Its historical release, dates, results and out-of-scope statements are not the Final baseline.

| Legacy case | Final reuse / deliberate change |
| --- | --- |
| DQ-UAT-01 auth/roles/logout | Reuse on actual final source; observe visible login focus and record actual browser metadata |
| DQ-UAT-02 normal join/call/complete/refresh | Reuse; retain a stable completed owner ticket for persistence/history |
| DQ-UAT-03 duplicate in WAITING/CALLED | Reuse; terminal rejoin also appears in 09/10 |
| DQ-UAT-04 party boundaries/CLOSED | Replace fixed 1..8 with actual queue.maxPartySize; CLOSED is prepared/restored through the assigned Host's product UI/API, not old manual SQL instructions |
| DQ-UAT-05 wrong role/unassigned Host | Extend to new history/summary/tables/Seat/No-show/queue-status routes |
| DQ-UAT-06 ownership/no disclosure | Extend to ticket events and cross-queue Host checks |
| DQ-UAT-07 FIFO/unresolved/invalid transitions | Reuse on final source; preserve exact own fixture IDs; no injected production defect |
| DQ-UAT-08 new-session/read-back/actual restart | Reuse with exact final source/image/revision and separately authorized operator action; browser refresh alone remains insufficient |

Add cases 09–15 for F-04..F-08 and final presentation behavior. The reviewed feature contracts and SDS define expected behavior; these cases do not create new business rules. Old Sprint 1 text excluding these features no longer describes this Final test scope.

## Setup and recording

Complete [coordination gates](coordination.md) first. Use [the blank result template](results-template.md) for every actual attempt. Record independent tester/team, time/timezone, browser/version/OS, expected/actual, source/revision, evidence and remaining fixture state. Internal rehearsals identify DineQ as the tester; never credit an uninvolved team.

Proposed account labels (confirm actual availability privately): C1 `customer03@dineq.test`, C2 `customer04@dineq.test`, C3 `customer05@dineq.test`, C4 `customer06@dineq.test`; H1 `host1@dineq.test` assigned Main; H2 `host2@dineq.test` unassigned; H3 `host3@dineq.test` assigned Bar; ANON signed out. No password is part of this packet. Each role uses an isolated session.

Read actual Q_MAIN/Q_BAR IDs, names, status and maxPartySize from `GET /api/queues` -> `data`; never use restaurant.id. Record actual table IDs/capacities/occupiedEntryId. Ticket numbers are not assumed to start at 1. Before any Call Next, confirm it will select this attempt's own oldest WAITING ticket and no unrelated CALLED entry exists. If not, STOP/BLOCKED; do not drain/reset others' data.

UI steps use the deployed product. Explicit API steps are supporting requests by the independent tester on the agreed origin, using the browser's existing HttpOnly session. Do not read/paste cookies or inject user identity/role. If the tester cannot perform an API step, record it BLOCKED and arrange independent execution; a hidden button is not backend evidence.

## Core Sprint 1 regression cases

### DQ-UAT-01 — sign-in, roles and sign-out

- As ANON, protected `/api/auth/me` is 401 UNAUTHENTICATED and no private data is shown. Incorrect password and unknown email both return the same generic 401 INVALID_CREDENTIALS; never capture the login payload/password.
- Correct Customer login uses the server role and lands on `/queues`; H1 lands on its assigned queue; H2 sees no assignment. Record whether keyboard submission produces a visible focus indicator on the heading. Record browser/version and the precise scope of this human observation.
- Logout returns 204. Protected reload and `/auth/me` return 401. Do not claim an old-token replay was independently tested unless that replay actually occurred; automated support is a separate record.

### DQ-UAT-02 — normal join/call/complete and owner refresh

- With a clean agreed queue, C1 joins a valid party (e.g. 4 within the actual limit). Record UUID/ticketNo/queueId/partySize and WAITING state.
- H1 refreshes; Call Next returns exactly that UUID in CALLED state. Complete returns the same UUID COMPLETED. Verify C1 Refresh/new session reads the same completed ticket and timestamps. Retain T02 and its events; do not delete/recreate it for later evidence.

### DQ-UAT-03 — duplicate active tickets

- C1 joins once, then repeats Join while WAITING: 409 DUPLICATE_ACTIVE; no extra entry or number consumption. H1 calls the owned ticket, then C1 repeats Join while CALLED: same rejection.
- Read back the original record/counter behavior using visible subsequent numbers and owner history; do not assume the initial counter. Finish only that test ticket after recording the result.

### DQ-UAT-04 — per-queue party boundaries and CLOSED rejection

- Read each queue's actual maxPartySize. Confirm lower/upper valid values (1 and limit), then supporting API rejects 0, limit+1 and non-integers with 400 INVALID_PARTY_SIZE. UI and API ranges agree; no ticket is created on rejection.
- **Only in the jointly agreed quiet window**, H1 closes the recorded Q_MAIN using the product control and records the operator, original OPEN state and action/time. A valid new Join is 409 QUEUE_CLOSED, while existing owned WAITING/CALLED tickets remain serviceable. Invalid party size is still validated under the documented rule order; do not use invalid input to expect QUEUE_CLOSED.
- **Reopen Q_MAIN through the product and confirm/record OPEN before starting any other case**, not merely before further joins. Verify no rejected request consumed a ticket number. If reopening/verification fails, stop the other mutating cases, record the actual state and mark them BLOCKED pending operator resolution. No direct SQL, reseed or status change is performed by publishing this case.

### DQ-UAT-05 — role and assignment enforcement

- As ANON, protected history/summary/events with malformed IDs are 401. As Customer, Host-only routes (including malformed IDs/bad filters) are 403 before validation; capture actual API codes without private data.
- H2 and H3 cannot read/mutate H1's queue. H1 cannot operate Q_BAR. Use actual existing resources for assignment/ownership checks; 404 for an absent resource is not proof of 403 enforcement.
- Include representative legacy Host mutation and new history/summary reads. For mutating endpoints use only this attempt's fixtures; rejection leaves their state unchanged.

### DQ-UAT-06 — owner isolation and ticket events

- Create C2's owned WAITING fixture T06. C1 cannot read that entry or its events (403); C2 and the active assigned Host can. H2/other-queue Host cannot. No email/actor identity is disclosed in events/history responses.
- As the legitimate owner, read the same record before/after forbidden requests and verify it did not change. Retain evidence before legitimate cleanup of T06.

### DQ-UAT-07 — FIFO, unresolved called guard and invalid transitions

- C1 then C2 create two known WAITING entries. H1 calls the older ticket; verify its UUID/number and that the other remains WAITING. Party size never changes FIFO.
- A second Call Next while it is unresolved returns 409 UNRESOLVED_CALLED and changes nothing. Complete the correct CALLED entry, then call/complete the next owned entry; invalid repeat/non-CALLED transitions are rejected per contract.
- Empty Call Next is 404 NO_WAITING_ENTRY only when the queue is truly empty and no CALLED entry remains. Do not touch unrelated data or deploy a controlled FIFO defect.

### DQ-UAT-08 — preserved state across new session and real app operation

- Record exact T02 COMPLETED and an owned WAITING fixture T08, plus authorized event histories, source/revision/image and read time. New owner/Host sessions retrieve the same records; distinguish this from the restart subcase.
- Pause ticket mutations. A named operator performs the separately authorized application restart/redeploy operation with the agreed durable DB/image and records actual before/after identity and timing. Partner rereads the SAME IDs and compares ticket fields/events. No Join/Call/Complete is repeated just to replace missing evidence.
- If no approved operation or identity evidence exists, the restart subcase is BLOCKED, not PASS. Preserve unexpected JSON exactly; do not repair a contradictory state in the report. Record permitted cleanup only after comparisons are complete.

## Added Sprint 2/3 cases

### DQ-UAT-09 — Customer cancellation and rejoin (F-04 AC-28..35)

- C1 cancels its own WAITING ticket through confirmation: CANCELLED with retained history/event; cancelling another Customer's ticket is forbidden.
- Cancellation of CALLED/terminal entry is 409 INVALID_TRANSITION without changes. After legitimate cancellation C1 can rejoin with a new number behind existing WAITING entries; no number/history reset.

### DQ-UAT-10 — No-show (F-05 AC-36..39)

- On this attempt's CALLED entry, assigned H1 confirms No-show: NO_SHOW with the correct retained ticket and one transition event. Owner refresh/event view confirms it.
- Repeating No-show or applying it to a non-CALLED entry is rejected. The owner can rejoin with a new number; older WAITING entries retain priority.

### DQ-UAT-11 — capacity, Seat and Release (F-05 AC-40..45)

- Required fixture gate: the reviewed/merged #136 procedure has actually been run by the separately authorized operator on the target production database, and T1/T2 with expected capacities/occupancy have been verified. Otherwise this case is BLOCKED; do not substitute local seed evidence.
- With a known CALLED party of 5, the UI offers fitting AVAILABLE tables. Supporting API Seat to the available 4-seat T1 rejects with 409 INSUFFICIENT_CAPACITY; occupied target gives 409 TABLE_OCCUPIED with no mutation. Use only owned occupancy fixtures for this test.
- Seat at the fitting free table: same ticket becomes COMPLETED and the chosen table OCCUPIED by that ticket. Owner/event history retains the terminal result; legacy table-less Complete still works for its separate owned fixture.
- Release only the table occupied by this attempt's entry: AVAILABLE; repeated Release is idempotent. Prior historical ticket/table link is retained. Do not release another group's table to arrange this case.

### DQ-UAT-12 — multiple queues and idempotent open/close (F-06 AC-46..51)

- Required fixture gate: the reviewed/merged #136 procedure has actually been run by the separately authorized operator on the target production database, and Bar counter/its Host assignment have been verified. Otherwise this case is BLOCKED.
- Verify two actual queues, their names/limits and separate H1/H3 assignments; H2 remains unassigned. Customer can hold one active ticket per queue; queue numbers/states do not affect the other queue.
- Wrong-queue Host reads/mutations reject 403. Repeat a valid same-status open/close request: 200, no reset. Reuse 04C's real closed-Join/service-existing/read-back/restoration evidence when it belongs to this same release/attempt; do not fabricate a second run.

### DQ-UAT-13 — history filters and events (F-07 AC-52..59)

- Customer filters only its own tickets. Assigned Host history includes that queue's actual statuses only. Combine status/from/to; verify newest-first ordering, inclusive from/exclusive to on createdAt, clear and filtered-empty behavior. Invalid/repeated status or invalid/reversed dates are 400 VALIDATION_ERROR after permission checks.
- Owner/assigned Host events show the actual ordered transitions for retained Join/Call/Complete/Cancel/No-show fixtures, with exactly eventType/fromStatus/toStatus/occurredAt and no actor identity. Wrong owner/assignment is 403. CLOSED queues remain readable by their assigned Host.

### DQ-UAT-14 — report totals and period semantics (F-08 AC-60..64)

- Record a settled baseline and actual Host-history rows for the chosen period; if needed prepare owned CALLED and WAITING fixtures under the FIFO guard. Compute expected counts from those rows before comparing the six summary totals. Do not assume a shared queue has only this run's tickets.
- Verify joined equals the sum of five current-status counts. The date range selects join times, not completion/event times; from is inclusive and to exclusive. Valid no-data periods have six zeros. UI labels state "Tickets joined in this period" and current status.
- Supporting API with unknown `status=WAITING`, `status=DONE` or repeated status gives 200 and identical totals for otherwise valid authorized bounds. Invalid from/to still rejects; foreign Host/Customer rejection still precedes query validation.

### DQ-UAT-15 — usable states and keyboard observations (FR-15 / NFR-07)

- On actual browser/version, check key Customer and Host journeys with keyboard focus, Enter submissions, visible error/recovery and useful real empty states. Record exact actions/scope; never label an automated test as a human audit.
- Inspect the applicable screen sizes and the now-deployed known history/summary deep links via direct navigation/Refresh. A screenshot with a simulated response is a UI-state illustration, not an independent real-backend failure result.
- In an agreed API check, an oversized synthetic JSON request above the documented limit to public `/api/auth/login` returns 413 PAYLOAD_TOO_LARGE (F-09 AC-70..72), with no successful login/state change. Do not put a real password into this captured request. Keep the earlier role-before-parser rejection checks separate.
- Findings feed #135/#137 and the actual accepted final version. This sample UAT observation alone does not complete every cell of the full developer AC-74/75 checklist.

## Suggested order, cleanup and decision

Agree a session order around real fixtures: 01 -> 04 boundaries -> 02 -> 03 -> 05/06 -> 07 -> 09/10/11 -> 12/04C -> 13/14 -> 08 -> 15. Adjust only after documenting dependencies/remaining active fixtures; retain T02/T08 until their comparisons. Partner and owner record any paused/interrupted case separately.

Use only legitimate actions on owned fixtures; no deletion, counter reset, mass-draining, reseed or fake evidence. Any live code/revision change needs a new version boundary and affected retests. The independent team must provide its own written final decision using the [template](results-template.md); developer CI and case counts alone do not supply acceptance.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-04 | Proposed reuse/change map for eight reviewed Lab 6 cases plus seven Final cases; all NOT EXECUTED |
| v0.2 | 2026-12-04 | PR #147 review: explicit quiet-window/restore-before-other-cases rule and required real demo-preparation gates for 11/12; all outcomes remain NOT EXECUTED |
