# F-07 Queue History and Filters - Sprint 3 Contract

> **Status:** Final contract v0.5 (reviewed in PR #140), results v0.6 (2026-12-02). F-07a retains its recorded baseline implementation; F-07b AC-58/59 PASS locally on the feature branch (section 6), review/integration/deployment pending.

เป้าหมาย: ผู้ใช้ดูประวัติของคิวที่ตนมีสิทธิ์เท่านั้น และกรองตามสถานะและช่วงเวลาได้ แบ่งเป็นสองส่วนตาม Checkpoint: **F-07a (วางแผน Implement ใน Deliverable 2)** คือตัวกรองประวัติตั๋วของ Customer และ **F-07b (PLANNED)** คือประวัติของ Host และประวัติการเปลี่ยนสถานะของตั๋ว

## 1. F-07a: Customer History Filter (วางแผน Implement)

API: `GET /api/me/entries` เดิม เพิ่ม Query Parameter ที่ไม่บังคับ (ไม่ส่ง = พฤติกรรม Sprint 1 เหมือนเดิมทุกประการ)

| Parameter | ชนิด | ความหมาย |
| :---- | :---- | :---- |
| `status` | หนึ่งในค่า `WAITING`, `CALLED`, `COMPLETED`, `CANCELLED`, `NO_SHOW` (ตัวพิมพ์ใหญ่ตามนี้) | กรองสถานะของตั๋ว |
| `from` | ISO 8601 Timestamp ที่มี Timezone (`Z` หรือ `+07:00`) | `created_at >= from` |
| `to` | ISO 8601 Timestamp ที่มี Timezone | `created_at < to` |

กฎ:

- กรองเฉพาะตั๋วของผู้เรียก (`customer_id` มาจาก Session); Host เรียก Endpoint นี้ยังได้ 403 ตามเดิม (SDS C.6.3)
- Parameter ที่ไม่รู้จักถูกละเว้น; ค่าซ้ำ (`status=A&status=B`), ค่าว่าง (`status=`), `status` ที่ไม่อยู่ในรายการ, `from`/`to` ที่ Parse ไม่ได้หรือไม่มี Timezone, หรือ `from` > `to` คืน `400 VALIDATION_ERROR` และไม่ Query ข้อมูล
- ลำดับผลลัพธ์คงเดิม: `created_at DESC, ticket_no DESC` เพิ่ม `id` เป็นตัวตัดสินสุดท้ายให้ลำดับคงที่
- ไม่พบรายการคืน `200 { "data": [] }`; Ticket JSON ไม่เปลี่ยน
- ไม่มี Pagination (NFR-04 วัดที่ 100 ตั๋ว)

UI (`/my-queue`): ฟอร์มตัวกรอง (เลือกสถานะ, ช่วงเวลา), ปุ่มใช้ตัวกรอง/ล้างตัวกรอง, Loading, Empty ("ไม่พบตั๋วที่ตรงกับตัวกรอง"), Error ที่อ่านเข้าใจได้; ค่าเวลาจาก `datetime-local` ถูกแปลงเป็น ISO 8601 ก่อนส่ง; ใช้ Keyboard ได้

| AC / Test ID | เงื่อนไข / Test Input | Expected Result | Test Level |
| :---- | :---- | :---- | :---- |
| AC-52 / TEST-52 | Customer มีตั๋ว WAITING, COMPLETED, CANCELLED (หลายคิวได้); `GET /api/me/entries?status=CANCELLED` และ `status=COMPLETED`; ไม่ส่ง Parameter | แต่ละ Query คืนเฉพาะตั๋วสถานะนั้นของตนเอง; ไม่ส่ง Parameter คืนทุกใบ เหมือนพฤติกรรมก่อนหน้า | API + DB |
| AC-53 / TEST-53 | ตั๋วสร้างที่เวลา t1 < t2 < t3; `from=t2`, `to=t3`, `from=t2&to=t3`, `from` เท่ากับ `created_at` พอดี, `to` เท่ากับ `created_at` พอดี | `from` รวมค่าที่เท่ากัน (>=) และ `to` ไม่รวม (<); ผลตรงกับการคำนวณเทียบ DB | API + DB Boundary |
| AC-54 / TEST-54 | `status=DONE`, `status=`, `status=WAITING&status=CALLED`, `status=waiting`, `from=yesterday`, `from=2026-11-28T10:00:00` (ไม่มี Timezone), `to` ผิดรูปแบบ, `from` > `to` | 400 `VALIDATION_ERROR` ทุกกรณี; ไม่มีข้อมูลรั่ว; Parameter ที่ไม่รู้จัก (`foo=1`) ถูกละเว้นและได้ 200 | API Boundary |
| AC-55 / TEST-55 | Customer A และ B มีตั๋วหลายใบ; A กรองด้วยทุก Parameter; Host ที่ Assigned และไม่ Assigned เรียกพร้อม Filter; ไม่มี Session | A ได้เฉพาะของ A; Host 403 `FORBIDDEN` (ก่อนตรวจ Filter); ไม่มี Session 401 `UNAUTHENTICATED`; Response ไม่มีข้อมูลของ B | API + Authorization |
| AC-56 / TEST-56 | ตั๋วหลายใบเวลาเดียวกันและต่างเวลา; กรอง `status` + ช่วงเวลารวมกัน; Filter ที่ไม่ตรงใบใดเลย | ลำดับ `created_at DESC, ticket_no DESC, id`; ผลตรงทั้งสองเงื่อนไข (AND); ไม่ตรงได้ `{ "data": [] }` | API + DB |
| AC-57 / TEST-57 | Customer เปิด `/my-queue`, เลือกสถานะ, ใส่ช่วงเวลา, ล้างตัวกรอง, ใส่ช่วงที่ไม่ตรง | ตั๋วที่แสดงเปลี่ยนตามตัวกรอง; Empty State ถูกต้อง; ใช้ Keyboard ได้; ข้อผิดพลาด 400 แสดงข้อความเข้าใจได้ | E2E (Playwright) |

## 2. F-07b: Host History and Ticket Event History (PLANNED)

ยังไม่ Implement ใน Deliverable 2; กำหนดสัญญาไว้เพื่อควบคุมการ Implement ภายหลัง

| API | บทบาท | ผล |
| :---- | :---- | :---- |
| `GET /api/queues/:queueId/history?status&from&to` | Host ที่ Assigned | ตั๋วทุกสถานะของคิวนั้นตามตัวกรองเดียวกับ F-07a (`from`/`to` เทียบ `created_at`); ไม่มีอีเมลหรือข้อมูลส่วนตัวของ Customer; `403` ถ้าไม่ Assigned, `404` ถ้าไม่มีคิว |
| `GET /api/entries/:entryId/events` | เจ้าของตั๋วหรือ Host ที่ Assigned | `200 { data: [ { eventType, fromStatus, toStatus, occurredAt } ] }` เรียงตาม `occurred_at, id`; ไม่มีข้อมูลส่วนตัวของผู้กระทำ; `403`/`404` ตาม SDS C.6.3 |

| AC / Test ID | เงื่อนไข | Expected Result | Level |
| :---- | :---- | :---- | :---- |
| AC-58 / TEST-58 | Assigned Host และ Host ที่ไม่ Assigned เรียก History ของคิว; Customer; ไม่มี Session | Assigned ได้ทุกสถานะตามตัวกรองและไม่มีข้อมูลส่วนตัว; Host อื่น 403; Customer 403; 401 | API + Authorization (PLANNED) |
| AC-59 / TEST-59 | เจ้าของ, Host ที่ Assigned และผู้อื่นเรียก Events ของตั๋วที่ผ่าน JOINED, CALLED, COMPLETED/CANCELLED/NO_SHOW | เจ้าของและ Host ได้ลำดับเหตุการณ์ครบถูกต้อง; ผู้อื่น 403; UUID ผิด 400; ไม่มีตั๋ว 404 | API + DB (PLANNED) |

## 3. Definition of Done

### Final implementation clarification (v0.5, PLANNED; review before F-07b tests)

- Host history returns `200 { data: Ticket[] }` with the existing eight Ticket keys: `id`, `queueId`, `ticketNo`, `partySize`, `status`, `createdAt`, `calledAt`, `completedAt`. It never adds Customer identity/email, event actor identity or historical table fields. Ordering and all `status/from/to` validation, duplicate-query rejection, unknown-query handling and sub-millisecond instant comparison are the same as F-07a. `from` is inclusive, `to` exclusive on `created_at`; no matches return `[]` and there is no pagination in this scope.
- Host-history checks run Session -> HOST role -> queue UUID -> queue existence (404) -> active HOST assignment (403) -> query validation -> SELECT. An unassigned Host must not learn query results; invalid filters cannot bypass a prior 401/403/404. OPEN and CLOSED queues are both readable by their assigned Host.
- Ticket events permit an authenticated CUSTOMER or HOST, then validate UUID, resolve the entry (404), and check Customer ownership or active Host assignment (403) before reading events. Return only `eventType`, `fromStatus`, `toStatus`, `occurredAt`, ordered by `occurred_at ASC, id ASC`; null `fromStatus` is retained for JOINED. No events returns `[]`. This is read-only: no event/ticket changes or new migration.
- UI entry points: assigned Host queue page links to `/host/queues/:queueId/history`; it uses the F-07a status/date controls and clear-filter semantics. Customer tickets on `/my-queue` and permitted Host-history tickets have a keyboard-operable event-history disclosure using the events API. Each view handles loading, empty and server-code/message errors; client-side links never replace backend permission checks. No new standalone Customer route is required.
- TEST-58 covers every ticket status, combined/invalid/date-boundary filters, deterministic order, empty and CLOSED queues, exact response fields, auth/role/resource/assignment/query precedence and a Host-history browser journey. TEST-59 covers permitted Customer/Host and forbidden identities, missing/malformed resources, the actual legal transition event sequences (including NULL JOINED source), timestamp ties, exact fields/no actor leak, empty history and event-disclosure browser states. Both groups remain **PLANNED** until recorded execution; no old F-07a PASS is used as F-07b coverage.
- Existing tests/fixtures: no existing assertion is planned to change. Add new route/service tests and isolated browser journeys. If new navigation requires a fixture response, document that impact before editing its test; preserve unrelated assertions. Contract review/merge precedes the F-07b test branch, followed by intended RED, separate evidence, implementation, GREEN and regression.

- F-07a: เทส TEST-52..57 เขียนก่อน, RED แล้ว GREEN พร้อมบันทึกผลรัน, Regression ทั้งชุดผ่าน (รวมเทสของ `/api/me/entries` เดิม), Playwright หนึ่ง Journey
- F-07b: Contract นี้ Review แล้ว สถานะ PLANNED ใน Traceability จนกว่าจะ Implement
- ไม่มี Secret; แถวใหม่ใน `docs/ai-use-log.md`

## 4. Dependencies

- F-07a ใช้ค่า `CANCELLED` (และ `NO_SHOW`) ที่เพิ่มใน Migration 003 ของ F-04 จึงต้อง Merge F-04 ก่อนเทสและ Implement; ไม่เพิ่ม Migration ใหม่
- ชั้นที่ไม่ต้องแก้: Authentication, Join/Call Next/Complete, Schema (F-07a)

## 5. Execution Results: F-07a (2026-11-28)

Recorded at commit `d52798182651a3eefe2dd7523cbcee108be4edf1` on branch `feature/f-07a-history-filter` (stacked on the F-04 branch because CANCELLED must exist; local PostgreSQL test database in an isolated schema; not merged, not deployed). RED: [f07a-red](../../evidence/f07a-red.txt), 15 failed / 173 passed / 0 skipped of 188 on unmodified application code. GREEN: [f07a-green](../../evidence/f07a-green.txt), 188 passed / 0 failed / 0 skipped; Playwright [f07a-e2e-green](../../evidence/f07a-e2e-green.txt), 8 passed (E2E-9 failed before the filter form existed).

| AC / Test | Actual file | Result |
| --- | --- | --- |
| AC-52 / TEST-52 | `server/tests/f07a-history.test.js` | PASS |
| AC-53 / TEST-53 | `server/tests/f07a-history.test.js` | PASS (from inclusive, to exclusive, offset form, empty range) |
| AC-54 / TEST-54 | `server/tests/f07a-history.test.js` | PASS (11 invalid inputs, each 400 VALIDATION_ERROR) |
| AC-55 / TEST-55 | `server/tests/f07a-history.test.js` | PASS (the owner-only case already held before the change) |
| AC-56 / TEST-56 | `server/tests/f07a-history.test.js` | PASS |
| AC-57 / TEST-57 | `client/e2e/sprint-2-history.spec.js` (E2E-9) | PASS |

Review fix (PR #109, P2, microsecond order of from and to): [f07a-fix-red](../../evidence/f07a-fix-red.txt) 3 failed / 191 passed / 0 skipped of 194 before the change, then [f07a-fix-green](../../evidence/f07a-fix-green.txt) 194 passed / 0 failed / 0 skipped and [f07a-fix-e2e-green](../../evidence/f07a-fix-e2e-green.txt) 8 passed at `d45a2be1a22d8b3e2e79822bafd7bad7ef5198f9`; the validation now compares epoch milliseconds plus the fraction as nanoseconds (contract unchanged: from after to is 400).

Not covered: F-07b (AC-58/59) stays PLANNED; no manual keyboard audit beyond the Enter-on-button step in E2E-9 (AC-74 stays PLANNED); no deployed-environment check. The one failing CI node check ('production image serves the built SPA') needs `client/dist`, i.e. `npm run build:client` first; it failed only when it ran before the first build in a fresh worktree and passes once the client is built (CI builds first). The suite was also re-run in a freshly recreated public schema (188 passed) because INFRA-03/04 read `table_schema = 'public'`, so earlier isolated-schema runs had inspected the shared public schema for those two tests.

## 6. Execution Results: F-07b (2026-12-02)

Recorded on branch `feature/f-07b-host-history` from `sprint-3-staging` `e30b3bc` (local Windows, PostgreSQL TEST database; not yet reviewed, merged or deployed). API RED: [f07b-red](../../evidence/f07b-red.txt), 39 failed / 292 passed / 0 skipped of 331 at `8440e14` (every F-07b failure is the missing endpoint; the 3 F-07b cases already passing are the anonymous-401 and no-write guards enforced globally). API GREEN: [f07b-green](../../evidence/f07b-green.txt), 331 passed / 0 failed / 0 skipped at `9405481`. Browser RED: [f07b-e2e-red](../../evidence/f07b-e2e-red.txt), 2 failed / 15 passed at `cef8b3d`. Browser GREEN: [f07b-e2e-green](../../evidence/f07b-e2e-green.txt), 17 passed at `ba6ac24`. No existing assertion changed.

| AC / Test | Actual file | Result |
| --- | --- | --- |
| AC-58 / TEST-58 | `server/tests/f07b-history.test.js` (29 cases); `client/e2e/final-history.spec.js` (E2E-16) | PASS (local, `9405481` API / `ba6ac24` browser) |
| AC-59 / TEST-59 | `server/tests/f07b-history.test.js` (13 cases); `client/e2e/final-history.spec.js` (E2E-17) | PASS (local, `9405481` API / `ba6ac24` browser) |

Not covered: no peer review, staging integration or deployed-environment check yet; no manual keyboard/screen-reader audit beyond the Enter/aria-expanded steps in E2E-16/17 (AC-74 remains with FINAL-04). The browser error state of the event disclosure uses a routed 403 response; the real backend 403 is covered by the API tests and by E2E-16 for an unassigned Host.

## Revision History

| Version | Date | Change |
| :---- | :---- | :---- |
| v0.1 | 2026-11-28 | Initial draft, committed before tests and implementation |
| v0.2 | 2026-11-28 | Add execution results for F-07a (AC-52..57) from f07a-red, f07a-green and f07a-e2e-green at `d527981`; contract text unchanged, F-07b still planned |
| v0.3 | 2026-11-28 | Correct the explanation of the failing CI node check (needs the built client) and note the clean-schema re-run of the suite |
| v0.4 | 2026-11-28 | Record the review-fix runs (f07a-fix-red/green/e2e-green) at `d45a2be`: from/to ordered at nanosecond precision; AC-54 text unchanged |
| v0.5 | 2026-12-02 | FINAL-01: propose implementation-ready F-07b response/filter/check-order/UI/STS detail; preserve all F-07a behavior/results and keep AC-58/59 PLANNED pending review, tests and implementation |
| v0.6 | 2026-12-02 | Add F-07b execution results (f07b-red/green, f07b-e2e-red/green at `8440e14`/`9405481`/`cef8b3d`/`ba6ac24`); contract text unchanged |
