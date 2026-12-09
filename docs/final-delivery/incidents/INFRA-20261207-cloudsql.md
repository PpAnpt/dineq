# INFRA-20261207 — Cloud SQL paused; DineQ unavailable

Classification: infrastructure availability incident, blocking external UAT while unavailable. Recovery verified; the original pause actor/time/policy remain unknown. This is not presented as a newly fixed application-code defect.

## Observed timeline (Asia/Bangkok, 7 December 2026)

| Time | Observation / source |
| --- | --- |
| Approximately 17:40–18:53 | [PpAnpt's #153 review](https://github.com/PpAnpt/dineq/pull/153#issuecomment-7538264113) reports 500/503 and Cloud SQL `409 invalidState`. These are reviewer-reported times; original Console screenshots are offered but not yet supplied in this evidence folder. The exact outage start is not established. |
| 19:57 | Codex's public GETs reproduced `/` 503 and `/login`, `/api/health`, `/api/ready` 500. Logs observed at 19:57:58 showed Cloud SQL connection failure, `ECONNREFUSED`, process exit(1) and startup TCP probe failure. These Console/log observations are a transcription from the investigation, not an exported Cloud Audit Log. |
| Before recovery | Cloud SQL overview showed `s21271a0d-pg` **Stopped**. Course portal said **Your team's database is paused to save cost**, data intact. Direct Console Start was disabled for the signed-in account. |
| 20:11:37 | After Siwarak / BBINGOAL signed into the course portal and authorized recovery, Codex clicked **Start the database again**. The observed SQL operation creation time was 20:11:37; portal said startup takes about 10 minutes. |
| 20:23:22 | Retained probe: ready and login 200, health still 503. This partial recovery was not declared complete. |
| 20:23:42 | Retained probe: health, ready and login **all 200**; ready reported `db: connected`. |
| 20:24:27 | Separate final GETs: `/`, `/login`, `/api/health`, `/api/ready` **all 200**. |
| Later that evening | The supplied partner report records a recovered-service run around 22:15–22:23 on the old release reference; this is not evidence that Final #152 had deployed. |

## Cause and resolution

Immediate cause established from observed state: the database was paused/stopped, so the application could not connect during its pre-listen database check and the instance exited. The portal identifies cost saving as the reason for pausing. **Who paused it, when it was paused, and whether a human or automated policy initiated it are not established**; no such audit record was retrieved.

Resolution: **team-initiated resume through the course portal**, executed by Codex under Siwarak / BBINGOAL's authorization, with Siwarak completing Google/portal sign-in himself. No TA start action or spontaneous recovery was observed. No application deployment, full seed, migration, IAM/billing change, data reset or ticket mutation was used for this recovery. Resuming the database is distinct from the separately authorized 9 December Final release.

The review also mentions a deployer permission denial for `cloudsql.instances.list`. That was not fixed by granting IAM permissions and does not independently establish the cause of the pause. The course portal's permitted resume path was used.

## Retained evidence and limits

- [Original recovery probe records](../../evidence/incident-20261207-cloudsql/recovery-probes.jsonl): UTC timestamps; add seven hours for ICT. Timeouts/transient failures are retained alongside recovery.
- [Four-path recovery confirmation](../../evidence/incident-20261207-cloudsql/final-verification.json): UTC `2026-12-07T13:24:27.218742+00:00`.
- Console/portal text and 20:11:37 operation time above were observed during the investigation. Original historical screenshots offered by PpAnpt remain pending; do not fabricate or recreate them as historical evidence.
- The exact outage duration cannot be calculated from intermittent probes and the approximate reviewer-reported start.
- This database resume does **not** satisfy Final UAT-08B: it occurred before the later test fixtures and was not an application restart/read-back checkpoint for the Final image.

Follow-up: record the operational requirement to check/resume the course database before agreed UAT windows; obtain course pause-policy/audit information if repeat prevention is needed. No prevention-policy or IAM change was performed by this documentation update.
