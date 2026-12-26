# Competition acceptance record · 26 December 2026

## 27 December 2026 follow-up

Release 60548e2 passed CI. Its production audit found 1,605 of 1,605 stored lines marked AI with matching sequence, bowler, batter and result after catch-up. That took 18 commentary requests including small partial retries. Two stubborn lines needed a narrower prompt during the manual recovery. Production WebSocket commentary lag over 27 matched recent deliveries was 6.782 to 105.612 seconds during catch-up. Historical lines took longer. The idle sequence remained at 1,601 for 61 seconds.

At maximum pace, 35,266 deliveries require 294 perfect batches. Modeled 28 daily scenarios by rotating the observed full-batch yields (120, 95, 120, 114, 120, 59 and eight more 120s), placing failed lines at either end, polling every ten seconds and allowing 9.217 seconds for processing. Each scenario used 310 or 311 calls and carried 31 to 115 deliveries into the next day. Including all 90 moderation and 60 question attempts gives at most 461 calls in those scenarios. Oldest-first selection reduced the worst modeled completed-line delay from 3,899 to 590 seconds. These are estimates. Persistent outages, many partial retries or poorer validation can still exhaust the 340-call commentary allocation. A full day of continuous public operation remains unverified.

## Main release preflight

On 26 December the existing Vercel preview returned 200 for the home page, health and readiness. The admin route returned 404. During 61 seconds without requests from the tester the sequence advanced from 1,469 to 1,470. HTTP returned 1,000 of 1,050 requested records. WSS replayed all 1,050 in order. Native WSS delivered 200 timed events to 50 clients with 255 replay events, estimated p95 419 ms and maximum 481 ms using the HTTP Date bounds below. This sample does not establish continuous hosting.

The revised build passed type checking, lint, six unit tests, isolated API and security tests and the local socket suite. The audit found zero known vulnerabilities. None of the 68 tracked files matched the local database password, signing secret or provider key. Local extended QA recorded 23 deliveries in 61 seconds with maximum gap 2,726 ms and 1,050 ordered deliveries on each transport. Restart, admin, chat and settlement assertions completed with a simulated provider. Separately, real Gemini 3.1 Flash Lite accepted friendly chat, rejected abuse through the application's 422 path and selected the scorer for a four-run fixture. All eight real commentary lines passed validation in a single request with the revised timeout. The probe substituted in-memory rows and intercepted writes. Production persistence and sustained provider quota remain unverified.

The protected Azure trial expires before the required coverage ends. No replacement was provisioned. Public M2 failed the prior cadence check. Full production sign-off remains blocked for the other milestones.

## Release branch retest

Public acceptance remains incomplete. The existing Vercel sequence increased from 1,452 to 1,454 over a 61-second observation without traffic from this tester. Other visitors could not be excluded. HTTP returned just 1,000 of 1,050 requested records. Native sockets returned all 1,050 in sequence. Both are failures of the public release criteria for continuous simulation and complete HTTP replay.

Two uncalibrated socket runs returned invalid p95 values of −103 and −306 ms, with maxima clamped to zero by the old test. These are excluded. The revised test uses monotonic client time and samples the HTTP Date header before and after the test. Its estimates assume synchronized edge and database clocks. The two public repeats each delivered 200 timed and 255 replay events across 50 clients, including five reconnects. Estimated p95/max were 432/450 ms in 21.478 s and 616/620 ms in 18.770 s. The historical 3,557 ms outlier has no proven root cause. Neither a cold start nor clock skew can be excluded.

Local repeat passed with p95 84 ms, maximum 91 ms. Recovery produced 23 deliveries in 61 seconds, maximum gap 2,801 ms, and 1,050 ordered events on both transports. A separate offline PostgreSQL 16 container retained a match and linked delivery after database restart. All three Edge flows passed, including keyboard entry, empty feed, offline state, reconnect, loading and retry. Widths included 320, 360, 375, 390, 768, 1024, 1440 and 1920. Full accessibility conformance is unverified.

Azure and Google plans were exercised without activation. No authenticated trial balance, expiry or project quota was available. Local and Vercel production settings lacked AI_KEY. The server is restricted to Gemini with a local mock exception for QA. M5 and M6 remain blocked. See RUNBOOK for demand estimates. Historical results below predate the release branch.

The criteria below summarize the supplied competition directive. The public tests target the existing deployment. Changes in 475be21 and 1752527 are local. A PASS is scoped to the checks named in its column.

| Requirement and files | Local result and acceptance checks | Public result |
|---|---|---|
| M1 · signup, login, fan and owner authorization · apps/api/auth.ts, dashboard.ts, prisma/schema.prisma | PASS · integration/api and security verified duplicates, invalid credentials, role manipulation, forged and expired tokens, and admin rejection. Recovery verified owner creation, login counts, event identity, private fields and simulator audit. | BLOCKED · no designated hosted accounts |
| M2 · continuous persisted scoring, restart and cycles · apps/api/store.ts, index.ts, packages/cricket-engine | PASS · unit and isolated restart checks, including 61 seconds without clients. Full unattended production rollover remains unverified. | BLOCKED · existing deployment still has request-driven simulation. A persistent host is required |
| M3 · native sockets, replay and sub-second delivery · apps/api/socket.ts, index.ts | PASS · ordered 1,050-record HTTP fixture and 50-client test. Earlier local timeout coincided with a PostgreSQL connectivity failure during parallel QA. | FAIL · initial maximum exceeded one second. Retest passed. Long hosted replay remains unverified |
| M4 · unique locked picks, bucket settlement, leaderboard · apps/api/store.ts, packages/shared | PASS · concurrent requests, locked over, settlement and leaderboard checked in api.mjs and recovery.mjs. See RUNBOOK for partial overs and 10/3/0 scoring. | BLOCKED · unverified on hosted accounts |
| M5 · stored live chat, rolling limit and real moderation · apps/api/index.ts, ai.ts | BLOCKED · local abuse 422, sixth attempt 429, concurrent burst and mock persistence passed. No live multilingual provider evidence | BLOCKED · provider access and quota unknown |
| M6 · grounded commentary and questions · apps/api/ai.ts | BLOCKED · mock structured commentary, numerical safeguards, unsupported questions and prompt rejection tested. Classification selects server-computed answers. Free-form explanations, durable budget enforcement and live quality remain unverified | BLOCKED · no approved key |
| M7 · responsive and accessible fan journeys · apps/web | PASS for Edge flow at 320, 360, 390, 768, 1024 and 1440 px. Signup, score updates, stats, question, rejection, prediction controls and logout tested. Owner browser verified users and login activity. Full WCAG 2.2 AA, INP and assistive technology review remain BLOCKED | BLOCKED · updated UI not deployed |

## Measurements

The final extended run verified two simultaneous viewers received the accepted mock-moderated chat message, followed by restart persistence. Both HTTP and native socket replay delivered all 1,050 fixture records in sequence. The second 61-second observation produced another 24 deliveries with a maximum gap of 2,674 ms. The rolling limiter uses Redis TIME. The burst test waits 11 seconds on the Windows host before checking a fresh ten-second Redis window because the clocks drifted during shorter waits.

The isolated simulator moved from sequence 14 to 38 with no match requests for 61 seconds. PostgreSQL recorded 24 balls between 14:50:25.191 and 14:51:22.949 UTC. The longest gap was 2,665 ms. An earlier attempt lost its database connection. The successful run used a new schema. Set EXTENDED_QA=1 and ADMIN_BROWSER=1 for the additional checks in tests/integration/recovery.mjs on Windows with Edge. This test retains its local QA schema and uses a mock provider.

tests/load/socket.mjs compares the stored ball timestamp with the receiving machine's clock. This includes database and network time and is sensitive to clock skew. The public baseline reached 3,557 ms with 50 clients, 250 replayed and 200 timed events. The repeat disconnected five clients for 4.1 seconds each. Sequence assertions found no gaps or duplicates. Counts include five reconnect catch-up events and exclude the subsequent warm-up sample for those clients.

| Run | Clients | Timed | Replay | p95 | Max | Duration |
|---|---:|---:|---:|---:|---:|---:|
| Local repeat | 50 | 200 | 255 | 32 ms | 34 ms | 17.155 s |
| Public repeat | 50 | 200 | 255 | 343 ms | 364 ms | 24.628 s |

Build, TypeScript, lint and six unit tests passed. npm audit reported zero known vulnerabilities. A limited tracked-file key-pattern scan found no matches. Remote CI remains unverified. Edge landing sample measured 796 ms LCP and 0.00201 CLS. [Mobile](evidence/320.png) · [Desktop](evidence/1440.png) · [Owner with mock provider](evidence/admin-mock.png).

## Release boundary

[Website](https://krikbuzz-live-chi-ecru.vercel.app/) · [Public API health](https://krikbuzz-live-chi-ecru.vercel.app/api/health) returned OK · native endpoint `wss://krikbuzz-live-chi-ecru.vercel.app/ws?matchId=demo&since=0`. The new [local dashboard](http://localhost:3000/admin) requires restarting with the updated build and an owner provisioned per README. Public /admin is pending release.

Use the persistent Docker Compose and Caddy deployment in RUNBOOK after approval. Verify backups, migrations, HTTPS, WSS, provider costs, public independence, full cycle rollover and monitoring through 31 January 2027 before submission. No push, deployment, purchase or availability commitment has been made.

## Azure worker acceptance, 27 December

The private Docker worker and Vercel used commit 2b8c096 and the same database. An idle observation saw 23 deliveries from 1,622 to 1,645 over 61.7 seconds with 2.601 to 2.838 seconds between deliveries. The worker recovered after a container restart. Public history verified runs, wickets and legal-ball progression for 263 consecutive deliveries across two innings boundaries and a new cycle. Azure trial coverage ends January 25. Separate database and Redis plan limits also require verification.

The first background batch validated 120 lines. PostgreSQL showed them within 5.198 seconds of reservation, with oldest and newest delivery delays of 333.780 and 9.266 seconds. Later batches dropped lines that omitted names. A revised prompt retained both participants and passed two separate 120-line Gemini probes, one with gaps. A full 24-hour quota run is still outstanding.
