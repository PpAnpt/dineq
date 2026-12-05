# Final verification matrix — initial scaffold

Status: v0.1, 3 December 2026, part of #139. **INCOMPLETE means final-release verification is not yet recorded; it does not mean the corresponding feature is absent.** Preserve source-qualified prior results in [the evidence register](evidence-register.md) and [historical traceability](../traceability.md). No final release/tag has been selected by this drafting task.

The [integrated candidate report](candidate-verification.md) now records source-qualified local automated checks and their retained failures. It does not fill pending main/revision/independent/manual identity fields or make every final row PASS.

This carries all 16 FR, 12 BR and 7 NFR from the approved [scope inventory](scope-and-contract-audit.md). It does not amend requirements or AC. Before submission, replace each pending actual-verification field with the exact final file/test name or measurement and recorded source, and expand the relevant reviewed AC/STS mapping. Every PASS needs a real final-version record.

| Requirement | Feature / responsibility | Reviewed target to verify | Actual final verification | Final result | Final identity |
| --- | --- | --- | --- | --- | --- |
| FR-01 | F-01 | Session/login/logout/current-user tests | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-02 | F-02/F-06 | Queue JSON/list, OPEN/CLOSED and assignment flags | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-03 | F-02 + Lab 7 | Join and per-queue boundaries under lock | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-04 | F-02/F-07 | Owner ticket read-back plus authorized event-history view | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-05 | F-03 | Assigned Host's WAITING/CALLED list | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-06 | F-03 | FIFO and one-unresolved-CALLED invariant | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-07 | F-03/F-05 | Legacy Complete and Seat terminal transition | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-08 | F-04 | Owner-only WAITING cancellation/rejoin | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-09 | F-05 | Assigned Host No-show | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-10 | F-05 | Fit/occupancy/Seat/Release and retained history | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-11 | F-06 | Multiple queues and assignment; currently seed/SQL-managed | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-12 | F-06 | Assigned Host open/close; reviewer must confirm broad SRS 'settings' wording means the bounded reviewed contract, not unimplemented general restaurant-settings CRUD | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-13 | F-07 | Customer/Host filters and authorized ordered event history | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-14 | F-08 | F-08 AC-60..64: six current-status totals of tickets joined in the selected period | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-15 | F-02/F-09 | Screen-state matrix and actual AC-75 audit | PENDING final case/output mapping | INCOMPLETE | PENDING |
| FR-16 | F-02..F-05/F-07 | Atomic event persistence plus permitted event read-back | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-01 | F-02/F-06 | Per-queue unique contiguous numbers, concurrent joins | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-02 | F-02/F-04/F-05 | One active ticket per Customer per queue; terminal rejoin | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-03 | F-01/F-03..F-08 | Session-derived roles, owners and assigned Hosts | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-04 | F-03/F-04/F-05 | Lowest waiting ticket, cancellation/no-show do not bypass FIFO | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-05 | F-03 | 409 UNRESOLVED_CALLED | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-06 | F-03/F-04/F-05 | Legal transitions and no-change rejection | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-07 | F-02/F-06 | CLOSED Join rejected with no number consumed; existing tickets serviceable | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-08 | F-02/F-03/F-06/F-07/F-08 | Cross-user and cross-queue backend checks, including all new read APIs | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-09 | F-02/Lab 7 | Per-queue range, absolute DB ceiling, under-lock read and migration-006 scope | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-10 | F-04/F-05 | Cancel only WAITING; No-show only CALLED; history retained | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-11 | F-05 | No undersized/occupied table; preserve FIFO | PENDING final case/output mapping | INCOMPLETE | PENDING |
| BR-12 | F-02..F-05 | Transition/event/occupancy atomicity and rollback | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-01 | All protected endpoints | Final 401/403 and no private response data | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-02 | Application/DB/deployment | Final ticket/event read-back across expected restart/redeploy | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-03 | F-02/F-06 | At least 30 simultaneous joins, distinct numbers | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-04 | F-09 AC-73 | Defined endpoints, 100 tickets/20 concurrent requests, p95 <=1000 ms; actual environment, warm-up and samples | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-05 | Auth/config/repository | Argon2id/token hashing plus scoped final secrets scan; no password in reports | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-06 | All APIs/UI | Defined 400/401/403/404/409/413 envelopes and readable errors | PENDING final case/output mapping | INCOMPLETE | PENDING |
| NFR-07 | F-09 AC-74 | Actual manual keyboard/focus/dialog checklist, not just automated clicks | PENDING final case/output mapping | INCOMPLETE | PENDING |

## Completion gates

- Verify the mapping against the final complete SRS/features/SDS/contracts, not this inventory alone. FR-12 broad settings wording still needs an explicit scope interpretation, not silent deletion.
- Include exact AC IDs, real test assertions/file names, measured targets/results and full final source/release on each row; a filename hint alone is not a verified case.
- Keep NFR-04’s actual environment, 100 tickets/20 concurrent requests and p95 <=1000 ms comparison; local historical timings do not establish Cloud Run performance.
- Manual keyboard observations, automated browser checks, simulated error images and independent UAT are different evidence categories. Do not substitute one for another.
- Final report outcome vocabulary is PASS / FAIL / SKIPPED / INCOMPLETE. Explain failed/skipped/incomplete requirements and unresolved blockers.
- Replace pending PDF page/evidence references only after rendering and checking the final document.

## Revision history

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-03 | Carry the full 35-row baseline into an unexecuted final-verification scaffold; no result promotion |
