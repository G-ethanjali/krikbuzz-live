# 27 December 2026

Validated the 60548e2 production catch-up and changed pending commentary to oldest-first after the retry simulation. See M1-M7-COMPLIANCE.md. Azure live resource access restored. The trial still ends before the required coverage date.

5fc3bb9 passed CI and public API tests including prediction uniqueness. Public WSS p95 was 626 ms and maximum 633 ms with 50 clients. HTTP and WSS each replayed 1,050 in order. Sequence 1517 advanced to 1518 over 61 seconds. The owner was provisioned. Gemini returned 120 matching lines in 7.282 seconds. A separate isolated worker test stored 120 validated lines in 8.365 seconds. Quota enforcement moved to one PostgreSQL function after concurrent client transactions timed out. See RUNBOOK for limits.

# 26 December 2026 • competition verification

Preflight from 62356b8 verified branch CI, zero npm audit findings, public WSS timing, isolated recovery and real Gemini fixture responses. The full batch required a retry at four seconds and passed in one attempt at nine seconds. Hosting coverage and provider capacity remain open. See the compliance record.

Release branch from 87c8765. Pinned Gemini endpoint, added batching and remote clock checks, fixed stale Live status during offline use, verified three Edge flows, isolated database restart, extended recovery and Azure/Google dry runs. Vercel failed public cadence and HTTP history. See M1-M7-COMPLIANCE.md. Use the release branch for CI while preserving the existing production site.

Started from clean d099b39. Migration 002 applied to local PostgreSQL. Extended recovery on a new schema passed owner provisioning and Edge dashboard, login audit, pause/restart, chat persistence, mock commentary, locking and settlement. Sequence 14 advanced to 38 during 61 seconds without match requests. Long HTTP replay returned 1,050 ordered fixture deliveries. Final local socket sample measured p95 32 ms, maximum 34 ms. Public samples varied from 364 to 3,557 ms maximum. No release authorized. See M1-M7-COMPLIANCE.md for current evidence and limitations.

## Historical checkpoint

Final retest on 26 December verified two-viewer chat broadcast, mock moderation, 1,050 ordered deliveries on each transport and a second client-free interval with 24 deliveries and a maximum gap of 2,674 ms. Extended recovery enabled in .github/test-api.sh. Release pending.

As of 24 December 2026 the workspace on main has uncommitted local implementation changes. History and license preserved. No push, purchase or public deployment. See docs/SPEC.md, TASKS.md and RUNBOOK.md.

## Checkpoints

- 0–1 • npm workspaces, tsconfig, lint, Docker, prisma/schema.prisma and migration 001, apps/api/auth.ts and admin.ts. PostgreSQL 16 and Redis 7 running locally. Prisma deploy succeeded and subsequent check found no pending migrations. Windows npm needed system trust roots and legacy peer resolution. Native password hashing uses @node-rs/argon2. Local .env, trust file and logs ignored.
- 2–3 • packages/cricket-engine, apps/api/store.ts and socket.ts. Demo runs independently. Native ws uses durable PostgreSQL cursor replay and Redis notifications. First loopback test 50 sockets, 250 replay, 200 timed events, 59 ms max. Repeat after rebuild 102 ms max, 250 replayed and 200 timed, no ordering or duplicate assertion failures. Each socket replays five and observes five subsequent sequences, last four timed, one reconnect. Timestamp measured from database insertion to receipt on same machine.
- 4–5 • packages/shared, apps/api/index.ts and ai.ts. API script passed concurrent same-user picks, duplicate signup, login, role denial, malformed seq, moderation, throttling and Q&A checks. Isolated recovery script passed admin control, stored chat and paused sequence after process restart, first over lock and one settlement, with a mock provider. Separate security script passed JWT signature/issuer/audience/expiry, server roles, injection-shaped input, response field and WS rejection checks. No real provider test.
- 6 • apps/web and public/mark.svg. Edge Playwright 1/1 passed including live feed, signup, stats, question, rejection, prediction controls and logout. Width checks at 320, 360, 390, 768, 1024, 1440. Reviewed four screenshot sizes in ignored test-results. One local headless landing sample LCP 1608 ms and observed CLS 0.01883 over initial load. INP unmeasured.
- 7–8 • tests, workflow, Dockerfile, compose.production.yml, Caddyfile, docs. npm run build, npm run check and npm run lint passed. Vitest 6/6 passed. npm audit reported zero known vulnerabilities after dependency upgrades and overrides. Linux Docker image krikbuzz-live:local built, production Compose configuration validated. CI, remote DNS/TLS and uptime unverified.

## Resume

Inspect git status -sb. Check docker compose ps and curl.exe http://localhost:3000/api/ready. If stopped run docker compose up -d, npm run db, npm run build and npm start. Run npm test, node tests/integration/security.mjs and node tests/load/socket.mjs to recheck. Use the runbook for recovery tests. Exact next external step is to supply approved AI_KEY, AI_MODEL, AI_URL in ignored .env and test real moderation, answers and commentary in an isolated instance. Public hosting requires a domain and authorization. Never push or deploy without approval.
Container verification. Started the Linux image alongside the Windows server sharing PostgreSQL and Redis. Readiness passed. Second instance on port 3077 passed 50 sockets, 250 replay, 200 timed events, 73 ms max. QA container stopped. Local server remains on 3000.
