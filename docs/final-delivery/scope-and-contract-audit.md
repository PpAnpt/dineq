# FINAL-01 scope, baseline and contract audit

Date: 2 December 2026. Refs [#132](https://github.com/PpAnpt/dineq/issues/132). This is a planning/source audit, not a final verification run. All future Final checks remain PLANNED until executed on their identified version.

## 1. Version boundaries

| Reference | Identity | Meaning |
| --- | --- | --- |
| Deployed main reference | f3e7c637457dd4f1f78e9bfabda513359fbcb538; tag v2.0-sprint2-rc1; revision s21271a0d-00008-g6r | Prior release, not the eventual Final submission |
| Latest Sprint 2 integration snapshot | e769e029695ff10caf415a84a3b9b72ee647f548 | Additional already reviewed tests/docs/measurement tools; merged into this planning branch without rewriting history |
| New integration branch | sprint-3-staging, initially created at the main reference | FINAL-01 PR imports the newer evidence/history and proposed Final contracts here; main is unchanged |
| Existing recorded local verification | s2-integration at 5e8c9a7: 289 passed; s2-e2e at b05cbd5: 11 passed; s2-cross-feature-e2e at d7f31d4: 15 passed | Historical source-qualified runs; do not attribute both suites to one source SHA or mark Final PASS from them |
| Existing measurement | ac73-latency at f3e7c63: p95 6 ms and 16.26 ms, local Windows/PostgreSQL | Historical local AC-73 result only; final-source measurement/target comparison still planned |

No deployed revision/digest was re-read during this task. Deployment identity above comes from the existing release record. No new build/API/UI/manual/UAT result is claimed by this audit.

## 2. Feature status and remaining work

| Feature | AC | Source status at the snapshot | Final work |
| --- | --- | --- | --- |
| F-01 auth | 01..06, 22 | Implemented and historically verified | Final regression on all protected old/new endpoints |
| F-02 join/own tickets | 07..13, 21, 23 | Implemented, per-queue BR-09 revision included | Final boundary/persistence/ownership and UI regression |
| F-03 Host FIFO/Complete | 14..20, 24 | Implemented and historically verified | Final FIFO/invalid transition/permissions/deployed journey |
| Lab 7 party limits | 25..27, 26b | Implemented; migration 006 and limited production boundary evidence exist | Keep deliberate-8 rule; final-source regression and identity |
| F-04 cancel | 28..35 | Implemented and historically verified | Final cancel/rejoin/FIFO, ownership, persistence |
| F-05 no-show/tables | 36..45 | Full code/UI and local/CI evidence exist; production tables absent | Final-source verification and reviewed synthetic deployment data; do not claim production Seat/Release from local captures |
| F-06 multiple queues/open-close | 46..51 | Code/local/CI evidence exist; second production queue absent | Synthetic data decision plus final multi-queue/cross-Host/closed-queue checks |
| F-07a Customer filter | 52..57 | Implemented and historically verified; limited deployed API observations | Preserve strict instants, sub-ms order, half-open range and owner-only results |
| F-07b Host history/events | 58..59 | Contract exists; not implemented | FINAL-02 after this contract clarification is reviewed |
| F-08 reports | 60..64 | Contract exists; not implemented | FINAL-03 after reviewed response/filter/permission/UI details |
| F-09a 413 | 70..72 | Implemented and historically verified | Final parser precedence/regression on new endpoints |
| F-09 remaining QA | 73..76 | Historical local AC-73; AC-74 checklist without results; UX/final QA incomplete | FINAL-04/06/07 actual measurement, manual audits, final suite and post-deploy verification |

AC-65..69 are not assigned by current contracts; do not invent missing feature requirements from this numbering gap. No required feature is removed or renamed technical debt.

## 3. Complete requirement inventory to carry into the final matrix

| Requirement | Responsibility / contract | Baseline evidence category; Final verification still required |
| --- | --- | --- |
| FR-01 | F-01 | Session/login/logout/current-user tests |
| FR-02 | F-02/F-06 | Queue JSON/list, OPEN/CLOSED and assignment flags |
| FR-03 | F-02 + Lab 7 | Join and per-queue boundaries under lock |
| FR-04 | F-02/F-07 | Owner tickets already exist; F-07b event views remain required |
| FR-05 | F-03 | Assigned Host's WAITING/CALLED list |
| FR-06 | F-03 | FIFO and one-unresolved-CALLED invariant |
| FR-07 | F-03/F-05 | Legacy Complete and Seat terminal transition |
| FR-08 | F-04 | Owner-only WAITING cancellation/rejoin |
| FR-09 | F-05 | Assigned Host No-show |
| FR-10 | F-05 | Fit/occupancy/Seat/Release and retained history |
| FR-11 | F-06 | Multiple queues and assignment; currently seed/SQL-managed |
| FR-12 | F-06 | Assigned Host open/close; reviewer must confirm broad SRS 'settings' wording means the bounded reviewed contract, not unimplemented general restaurant-settings CRUD |
| FR-13 | F-07 | Existing Customer filter plus remaining Host/event history |
| FR-14 | F-08 | Reporting summary is unimplemented, not debt |
| FR-15 | F-02/F-09 | Screen-state matrix and actual AC-75 audit |
| FR-16 | F-02..F-05/F-07 | Atomic event persistence plus permitted event read-back |
| BR-01 | F-02/F-06 | Per-queue unique contiguous numbers, concurrent joins |
| BR-02 | F-02/F-04/F-05 | One active ticket per Customer per queue; terminal rejoin |
| BR-03 | F-01/F-03..F-08 | Session-derived roles, owners and assigned Hosts |
| BR-04 | F-03/F-04/F-05 | Lowest waiting ticket, cancellation/no-show do not bypass FIFO |
| BR-05 | F-03 | 409 UNRESOLVED_CALLED |
| BR-06 | F-03/F-04/F-05 | Legal transitions and no-change rejection |
| BR-07 | F-02/F-06 | CLOSED Join rejected with no number consumed; existing tickets serviceable |
| BR-08 | F-02/F-03/F-06/F-07/F-08 | Cross-user and cross-queue backend checks, including all new read APIs |
| BR-09 | F-02/Lab 7 | Per-queue range, absolute DB ceiling, under-lock read and migration-006 scope |
| BR-10 | F-04/F-05 | Cancel only WAITING; No-show only CALLED; history retained |
| BR-11 | F-05 | No undersized/occupied table; preserve FIFO |
| BR-12 | F-02..F-05 | Transition/event/occupancy atomicity and rollback |
| NFR-01 | All protected endpoints | Final 401/403 and no private response data |
| NFR-02 | Application/DB/deployment | Final ticket/event read-back across expected restart/redeploy |
| NFR-03 | F-02/F-06 | At least 30 simultaneous joins, distinct numbers |
| NFR-04 | F-09 AC-73 | Defined endpoints, 100 tickets/20 concurrent requests, p95 <=1000 ms; actual environment, warm-up and samples |
| NFR-05 | Auth/config/repository | Argon2id/token hashing plus scoped final secrets scan; no password in reports |
| NFR-06 | All APIs/UI | Defined 400/401/403/404/409/413 envelopes and readable errors |
| NFR-07 | F-09 AC-74 | Actual manual keyboard/focus/dialog checklist, not just automated clicks |

The final matrix in FINAL-08 must add the exact test file/case, measured value where relevant, execution counts and final source/version for every row. This inventory is not a substitute for those results.

## 4. Contract readiness decisions proposed for review

- F-07 v0.5 clarifies the existing F-07b endpoints, exact eight-key Ticket shape, shared filter precision, read permission order and Host/owner UI entry points. AC-58/59 remain PLANNED; F-07a implementation/results stay unchanged.
- F-08 v0.3 clarifies query echoes, exact totals, half-open created_at range, role/resource/query order, empty/invalid states and source-level tests. AC-60..64 remain PLANNED.
- SDS C.10 links these proposed read APIs and permission rules. No schema change, route handler, new role or business transition is implemented in FINAL-01.
- UI refresh changes presentation within the same API/business contracts. A new data field, flow or business rule must be proposed/reviewed separately before code; avoid a framework rewrite before submission.
- Existing pending PR #116 is approved but currently conflicts with Sprint 2 logs; do not run it merely because it was approved, or silently cherry-pick it. Its owner may reconcile and merge it in its reviewed target, then a later integration PR can import it if required. PR #67 is a Lab 6 ledger, not a Final feature dependency.

## 5. Product/release risks to resolve in later issues

| Risk | Required handling |
| --- | --- |
| Production has no second queue/tables | FINAL-05 reviews insert-only/idempotent data preparation; no account/password/history overwrite; explicit production authorization |
| Feature branch or clean-clone tests hit a shared DB | Independent *_test database/schema, validate TEST_DATABASE_URL and no fallback to dev |
| UI work overlaps feature screens | Claim issue/branch, coordinate shared files, keep API/permission tests intact |
| Main merge deploys | Teammate review + same-head CI + separate explicit release permission; no auto-merge |
| New integration branch has no required protection pattern | Trigger CI in FINAL-01; maintainer checks protection/required-check enforcement, do not assume it |
| UAT partner unavailable late | Arrange early; a developer cannot sign independent acceptance for the partner |
| Different final commits across evidence | Retain actual headers, show equivalence only after a real path diff, repeat affected checks after changes |
| Video limit conflict | Detailed brief says <=4 minutes; target <=4 pending official clarification; no invented TA response |

## 6. FINAL-01 review gate

- [x] Agreed plan has eight issues, rotating ownership and video in the submission checklist.
- [x] All baseline FR/BR/NFR and features accounted for without silently dropping scope.
- [x] Remaining F-07b/F-08 detail is proposed before tests/implementation, with revision history.
- [x] Old evidence and production limitations are separated from Final verification.
- [x] New integration/feature branch flow and CI changes are reviewable.
- [ ] Teammate confirms contract details and the bounded FR-12 interpretation, reviews this PR and merges it.

Issue #132 is In Review when this output is submitted; it is not Done until that review/merge. Feature implementation starts in subsequent issues.

## Revision History

| Version | Date | Change |
| --- | --- | --- |
| v0.1 | 2026-12-02 | First complete Final baseline/gap inventory and contract/readiness proposal; no runtime implementation or final PASS claim |
