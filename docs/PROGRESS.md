# 27 December 2026

## Local review from 566cb8d66be815a7813ca10c808e24a7cdedfca6

Owner holds release. Bounded free-tier Gemini tests authorized and run. No production writes, push or deployment. Preserve untracked .vscode/. Resume at Gate 5 after competition confirmation and release authorization. Existing Azure coverage through 31 January 2027 remains UNVERIFIED.

| Task | Local evidence |
|---|---|
| T01 PASS | Edge sidebar, theme, notification panel, match and player search, mobile navigation. |
| T02 PASS | Sequence 143 reconstructed 184/10 from 119 legal balls and 17/1 from 11. Replaying through 165 matched individual batters, bowlers, overs, extras and scores. |
| T03 PASS | Local engine fixture with a wide, 119 singles, a wicket and 12 chase singles matched Worm, Manhattan and rate totals. Estimate withheld on incomplete history and 32.65% on the full fixture. Model calibration UNVERIFIED. |
| T04 PASS | Concurrent API picks, first-delivery lock, separate wide and no-ball checks, 10/3/0 boundaries, settlement and leaderboard. |
| T05 PASS | Two socket recipients and chat after restart passed with mock moderation. Five HTTP 422 responses then one 429 in burst test. Genuine Gemini returned SAFE and BLOCK for separate English messages. HTTP 200 and 422 respectively. Only the safe message persisted and reached the socket. |
| T06 PASS | Local grounded answers, refusal, mock validation, retry ordering and quota checks passed. An in-memory test of apps/api/ai.ts with simulated fetch errors and a controlled clock confirmed no request on quota denial, 6000 ms chat timeout configuration, one retry, HTTP 503 after two timeouts, 15 s cooldown and a 120 s Retry-After on HTTP 429. See genuine provider checks below. Sustained capacity UNVERIFIED. |
| T07 PASS | Signup, login, sign out, JWT and server roles, invalid input, redaction and rejected socket checks. Google login and recovery NOT IMPLEMENTED. |
| T08 PASS | Four Edge tests passed in 21.6 s at configured localhost origin. Widths 320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920. Landing LCP 532 ms, CLS 0.00618 in one run. Earlier IP origin failed live status and one localhost run missed the empty state. Full unchanged rerun passed. Assistive technology UNVERIFIED. |

Local QA used fresh Compose project krikqa184606 and three migrations. Build, strict check, lint, 7 unit tests, API, security, extended recovery passed. M2 measured 142 intervals from 2479 to 2816 ms, median 2664 ms. M3 measured 50 clients, 255 replayed, 200 timed, p95 143 ms, maximum 150 ms. Extended recovery replayed 1050 ordered deliveries each over HTTP and WebSocket.

### Bounded Gemini 3.1 Flash Lite verification

Isolated schema geminiqa184606, loopback API, existing worker and native WebSocket. Five outbound generation attempts including one 6 s timeout (chat HTTP 503). The harness stopped the automatic retry before sending it, so six local quota reservations were recorded. After warming TLS, four successful calls reported 4,981 tokens combined. Timed-out token use and project-wide totals are unknown. Owner confirmed free tier with billing disabled. No billing changes.

Gemini classified the question as rate in 855 ms. The answer matched the database snapshot at 9.36 runs per over. The application refused a request for hidden instructions locally. One 5,247 ms commentary request produced 120 validated and broadcast updates. Two new ball events arrived during the request. A separate database read matched all 120 sequences, player pairs and outcomes. Both QA containers stopped with data retained. Production multilingual moderation and 24-hour capacity remain UNVERIFIED.

Gates 1 and 3 PASS for scope and documentation. Gate 2 PASS for the local engineering checks including bounded genuine AI. Gate 4 pattern scan covered 24 reachable commits and tracked edits, with example placeholders only. Gates 5–8 BLOCKED by release hold. Baseline only, public root, health, readiness and matches returned 200. Sequence advanced from 23269 to 23405. Replay returned 251 consecutive records including 167 AI flags. Public chat IDs 1, 2 and 4–10 matched test markers in names or text. Attribution UNVERIFIED. No records changed.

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
