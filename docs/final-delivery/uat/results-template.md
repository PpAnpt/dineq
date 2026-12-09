# Independent Final UAT — blank result template

Copy per actual session/attempt. **Nothing below is an executed result or acceptance.** Fill from observations, not from the expected column.

| Session field | Actual value |
| --- | --- |
| Independent team / tester(s) / each person's role | PENDING |
| Start / end / timezone | PENDING |
| Browser name/version / OS / viewport | PENDING |
| Agreed URL / full source SHA / deployed revision / image identity | PENDING |
| Owner operator / smoke and readiness receipt | PENDING |
| Credential receipt (no secret value) | PENDING |
| Actual queue IDs, names, status, maxPartySize and assigned Hosts | PENDING |
| Actual T1/T2 IDs/capacities/occupancy and unrelated-ticket check | PENDING |

## Fixture ledger

| Actor label | Entry UUID / queueId | ticketNo / partySize | Status and timestamps before | After / time actually read | Evidence |
| --- | --- | --- | --- | --- | --- |
| PENDING | PENDING | PENDING | PENDING | PENDING | PENDING |

Do not store passwords, cookies, session tokens, login bodies or DB connection strings. Ticket numbers are observations, not assumed 1/2. Preserve old fixtures; no duplicate Join/Call/Complete merely to recreate a missing screenshot.

## Step results

| Case / step / attempt | Tester / timestamp | Expected | Actual HTTP/code/fields/UI | Result | Exact version | Evidence / finding |
| --- | --- | --- | --- | --- | --- | --- |
| PENDING | PENDING | From agreed case | NOT OBSERVED | NOT EXECUTED | PENDING | PENDING |

For a failure retain this row and open a new retest attempt. When blocked, name the missing prerequisite and remaining fixture IDs. Mark partial substeps separately; do not promote a case to PASS if a required substep was not observed.

## Optional authorized restart/redeploy checkpoint

| Field | Actual record |
| --- | --- |
| Authorization, operator and exact operation | PENDING; no operation authorized by this template |
| Before full source/revision/image, time, immutable fixture records | PENDING |
| Operation start/end and actual console/pipeline evidence | PENDING |
| After source/revision/image, traffic/readiness | PENDING |
| Owner and assigned-Host read-back of the SAME IDs and event sequences | PENDING |
| Comparison, outcome and remaining cleanup | NOT EXECUTED |

Browser reload alone is not an application restart. On an inconsistent state (e.g. WAITING with a completedAt value), retain the actual result and investigate; never fabricate a terminal-state read-back or modify JSON after the fact.

## Findings and retests

| Finding / severity / impact | Expected vs actual / reproduction | Reported source | Fix PR/source | Actual retest source/attempt/result | Open limitation/blocker |
| --- | --- | --- | --- | --- | --- |
| PENDING | PENDING | PENDING | PENDING | NOT EXECUTED | PENDING |

If no findings are observed, explicitly write "None observed in the executed scope" and identify that scope. It is not proof there are no bugs anywhere.

## Independent final decision

| Decision field | Partner's actual statement |
| --- | --- |
| Accepted / Accepted with limitations / Not Accepted | NOT PROVIDED |
| Decision-maker / team / date | PENDING |
| Full accepted source / revision / image | PENDING |
| Executed scope / remaining limitations / unexecuted cases | PENDING |
| Partner's written confirmation / evidence reference | PENDING |

Passed case counts alone do not supply this decision. DineQ developers must not sign on the independent team's behalf. Keep the original confirmation alongside any transcription.
