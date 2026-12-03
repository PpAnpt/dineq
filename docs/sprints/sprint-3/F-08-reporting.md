# F-08 Queue Reporting Summary - Sprint 3 Contract

> **Status:** F-08 v0.4 (2026-12-03): implemented and locally verified on the FINAL-03 branch; peer review, integration and deployment pending. Contract behavior remains v0.3.

เป้าหมาย: Host ที่ Assigned ดูสรุปจำนวนตั๋วของคิวตนเองตามสถานะ (รอ เสร็จ ยกเลิก No-show) ในช่วงเวลาที่เลือก

## 1. API

| Method | Endpoint | บทบาท | Request | Response |
| :---- | :---- | :---- | :---- | :---- |
| GET | `/api/queues/:queueId/summary?from&to` | Host ที่ Assigned | `from`/`to` ตามกฎของ F-07a (ไม่บังคับ; `created_at >= from`, `< to`) | `200 { data: { queueId, from, to, totals: { joined, waiting, called, completed, cancelled, noShow } } }`; `400 VALIDATION_ERROR`, `401`, `403`, `404` |

กฎ: ตัวเลขนับจากตั๋วของคิวนั้นในช่วงเวลา (`joined` = ทุกสถานะรวมกัน); ไม่มีข้อมูลส่วนตัวของ Customer; คิวว่างได้ตัวเลข 0 ทั้งหมดไม่ใช่ Error; ลำดับตรวจตาม SDS C.6.3 (Role → UUID → 404 → Assignment 403 → Query)

UI: หน้า `/host/queues/:queueId/summary` มีตัวเลขหกช่อง, ตัวเลือกช่วงเวลา, Loading, Empty (ศูนย์), Error; ใช้ Keyboard ได้

## 2. Acceptance Criteria (local results in section 4)

| AC / Test ID | เงื่อนไข | Expected Result | Level |
| :---- | :---- | :---- | :---- |
| AC-60 / TEST-60 | คิวมีตั๋วทุกสถานะอย่างละจำนวนที่รู้ | `totals` ตรงกับจำนวนใน DB ทุกช่อง และ `joined` = ผลรวม | API + DB |
| AC-61 / TEST-61 | ใส่ `from`/`to` ที่ตัดกลางข้อมูล; เพิ่ม `status=WAITING`, `status=DONE` และ `status=WAITING&status=CALLED` เทียบคำขอเดิม | นับเฉพาะตั๋วในช่วง (>= from, < to); `status` ถูกละเว้น ได้ 200 และยอดเท่าคำขอที่ไม่มี `status` | API + DB Boundary |
| AC-62 / TEST-62 | คิวที่ไม่มีตั๋วเลย | 200 และทุกช่องเป็น 0 | API |
| AC-63 / TEST-63 | Host ที่ Assigned กับคิวอื่น, Customer, ไม่มี Session, UUID ผิดและไม่มีคิว, Filter ผิด; เพิ่ม unknown `status` กับ `from/to` ที่ถูกและผิด | 403, 403, 401, 400/404, 400 ตามลำดับตรวจ; unknown `status` ไม่ทำให้เกิด 400 แต่ไม่ข้าม 401/403/404 หรือ `from/to` ที่ผิด; ไม่รั่วข้อมูลคิวอื่น | API + Authorization |
| AC-64 / TEST-64 | Host เปิดหน้าสรุปแล้วเปลี่ยนช่วงเวลา | แสดงตัวเลขตรง API; Empty/Error/Loading ถูกต้อง | E2E |

## 3. Definition of Done

### Final implementation clarification (v0.3, PLANNED; review before tests)

- The response has exactly `queueId`, `from`, `to`, `totals` inside `data`. Omitted `from/to` echo as null; supplied valid values echo the original ISO strings, preserving offsets/fractions. Validate only the defined `from/to` filters using F-07a's strict instant rules and sub-millisecond ordering. Repeated/empty/invalid instants, missing timezone or `from > to` produce 400 VALIDATION_ERROR; equality is a valid empty range. Unknown query parameters are ignored, as in the shared filter policy; a `status` filter is not part of this endpoint. For an authorized request to an existing assigned queue with valid `from/to`, `?status=WAITING`, `?status=DONE` and repeated `?status=WAITING&status=CALLED` are unknown parameters and ignored: return 200 with exactly the same totals as the otherwise identical request without `status`. They must not filter totals or produce 400. This does not override earlier authentication, assignment or valid `from/to` checks.
- `totals` has exactly integer `joined`, `waiting`, `called`, `completed`, `cancelled`, `noShow`. Count queue_entries of this queue by `created_at >= from` and `< to`, not by event count or terminal timestamps. `joined` is the sum of the five status counts. A valid queue with no matching rows returns six zeros, never a missing-resource error.
- Checks run Session -> HOST role -> queue UUID -> existence (404) -> active HOST assignment (403) -> query validation -> aggregate. CLOSED queues are readable by their assigned Host. Return no Customer/event actor identity or ticket rows. This endpoint and UI are read-only and need no new migration.
- `/host/queues/:queueId/summary` is reached from the assigned Host queue page. It displays all six totals, optional local datetime controls converted to zoned ISO strings, apply/clear buttons, loading/zero-data/error states and visible keyboard focus. Label the period explicitly "Tickets joined in this period" (and clarify "current status of those tickets"): all totals refer to tickets whose `created_at` falls in the range, not transitions or completions performed during it. Show the API's code/message on rejection; the backend remains authoritative.
- TEST-60/61 use known fixtures spanning all legal statuses, another queue and boundary instants, and compare every integer total with the DB, including identical 200 totals with valid/invalid/repeated unknown `status` values; preserve microsecond boundaries in SQL and validate fractional from/to ordering without millisecond truncation. TEST-62 covers both truly empty and filtered-empty results. TEST-63 covers anonymous/wrong-role/foreign-queue/invalid UUID/absent resource/invalid query combinations in the documented precedence, with no writes/private data; unknown `status` is ignored but never bypasses those checks or invalid `from/to`. TEST-64 covers report navigation, apply/clear, totals matching the API, zero/loading/error and keyboard use. All remain **PLANNED** until recorded execution.
- No existing assertion is planned to change. New report/navigation fixtures, if needed, must have their impact declared before editing the tests. After this clarification is reviewed/merged: write tests first, record intended RED, implement, record GREEN and run regression with unchanged meaningful assertions.

Contract Review แล้ว; เทสเขียนก่อน Implement; GREEN พร้อมบันทึกผลรัน; วัด NFR-04 ร่วมกับ F-09 (AC-73); ยังไม่ Implement ใน Deliverable 2

## 4. Execution results (2026-12-03)

Implemented from the reviewed v0.3 contract merged in #140, on branch `codex/final-03-reporting` from `sprint-3-staging` `a1f78b137384631125caee0f88e16675f8fd27b3`. No contract behavior, existing test assertion or migration changed. The implementation exports the existing parseInstant helper without changing it, uses a from/to-only parser and the shared active-Host assignment check, and adds a separate summary route/service plus Host screen.

- API RED at `d5dea4c`: [f08-red](../../evidence/f08-red.txt), 29 failed / 331 passed / 0 skipped of 360. Every failure was a missing summary route (404), not an import or fixture error.
- Browser RED at `9c9d2f1`: [f08-e2e-red](../../evidence/f08-e2e-red.txt), 2 failed / 17 passed / 0 skipped. The new journeys fail on the absent summary link/page; existing journeys pass.
- API GREEN at `6fba86b26c70a4e97e73c1cccc6cd4d77292d00a`: [f08-green](../../evidence/f08-green.txt), 360 passed / 0 failed / 0 skipped (15 files).
- Browser GREEN at the same source: [f08-e2e-green](../../evidence/f08-e2e-green.txt), 19 passed / 0 failed / 0 skipped. Includes E2E-9/16/17 regression.

| AC / test | Actual test | Result |
| --- | --- | --- |
| AC-60 / TEST-60 | server/tests/f08-summary.test.js (2 cases) | Local PASS at the GREEN source above |
| AC-61 / TEST-61 | server/tests/f08-summary.test.js (7 cases) | Local PASS: SQL microseconds, half-open range, original ISO echoes, ignored status |
| AC-62 / TEST-62 | server/tests/f08-summary.test.js (1 case) | Local PASS: empty/filtered-empty zeros, CLOSED readable |
| AC-63 / TEST-63 | server/tests/f08-summary.test.js (19 cases) | Local PASS: validation/auth/assignment precedence, privacy, no writes |
| AC-64 / TEST-64 | client/e2e/final-summary.spec.js (E2E-18/19) | Local PASS: real API totals/date controls, keyboard, zero/loading/error and real access rejection |

Environment: Windows, Node v24.14.0, a separate local PostgreSQL 18 cluster/database `dineq_final03_test`, browser API/web ports 33134/53134. Build passed; the existing production/workflow/evidence-helper checks passed 22/22. The E2E loading/error UI states use route control; actual backend authorization is tested directly and via unassigned Host navigation. No production requests or deploy, no manual full keyboard/screen-reader or performance audit; review/integration/final release checks remain pending. Raw reporter whitespace is retained; overwritten historical screenshots were restored.

## Revision History

| Version | Date | Change |
| :---- | :---- | :---- |
| v0.1 | 2026-11-28 | Initial draft (PLANNED) |
| v0.2 | 2026-12-02 | FINAL-01: propose exact query echoes/counts/check order/UI/STS for the existing report scope; AC-60..64 stay PLANNED and no runtime behavior is implemented |
| v0.3 | 2026-12-02 | Address PR #140 review: explicitly ignore unknown status (200 for otherwise valid authorized requests), pin TEST-61/63 coverage and require created-at/current-status UI wording; all AC remain PLANNED |
| v0.4 | 2026-12-03 | Record FINAL-03 F-08 API/browser RED/GREEN and source-qualified local AC-60..64 results; v0.3 behavior unchanged; review/integration/deploy and Final QA pending |
