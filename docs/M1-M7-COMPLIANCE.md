# Competition acceptance record · 26 December 2026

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
