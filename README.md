# Krikbuzz Live

[Open Krikbuzz Live](https://krikbuzz-live-chi-ecru.vercel.app/) · [System architecture](ARCHITECTURE.md)

**Every Ball. Every Moment.** Follow a simulated T20 match with a live scorecard, ball-by-ball commentary, native WebSocket replay and runs per over. Anyone can watch. Signed-in fans can predict over totals, track leaderboard points, ask match questions and participate in moderated chat.

## Demo access

1. Open the public site to watch the match and explore analytics without signing in.
2. For fan features, select **Sign in** → **New fan? Sign up**. Use a public display name (2–50 characters), an unused email address you control and a unique password (8–128 characters). Confirm the password and select **Create account**.
3. Returning fans can use **Sign in** with their own email and password. Open predictions before the next eligible over starts, or ask a question about the current score.
4. This is the live database. Registrations persist, and other viewers can see chat messages and leaderboard names. Keep personal details out of public fields. Open the profile and select **Sign out** when finished.

There is no shared demo password. Owner access is restricted to authorized operators.

## M1–M7 feature status

The local interface labels the T20 simulation and distinguishes pending commentary, factual ball updates and AI commentary. Open **My Predictions & Scoring Rules** under Predict for submitted picks and points. The latest local checks are in [PROGRESS.md](docs/PROGRESS.md). They do not establish a new production release.

Evidence reviewed on 27 December 2026. The [acceptance record](docs/M1-M7-COMPLIANCE.md) contains multiple release snapshots. The later Azure worker results supersede the earlier idle-simulation failure. These statuses describe the scope of recorded tests.

| Milestone | Status | Evidence and remaining limits |
| --- | --- | --- |
| M1 · Authentication and roles | Partial | Isolated tests covered signup, login, invalid tokens and owner restrictions. Private production owner sign-in and dashboard verification remain open. |
| M2 · Continuous scoring | Passed sampled checks | The Azure worker advanced 23 deliveries in 61.7 seconds without viewer traffic and recovered after restart. Public scoring checks covered 263 deliveries across innings and cycle changes. Hosting through 31 January remains unconfirmed. |
| M3 · WebSocket delivery and replay | Passed on retest | A 50-client public run recorded an estimated 419 ms p95 and 481 ms maximum. Ordered WSS replay covered 1,050 deliveries. An earlier 3,557 ms outlier remains unexplained. |
| M4 · Predictions and leaderboard | Partial | Public duplicate protection passed. Locking, settlement and leaderboard checks passed in isolation. A complete hosted settlement journey remains unconfirmed. |
| M5 · Moderated chat | Partial | Isolated persistence and burst-limit checks passed. Real Gemini probes accepted friendly text and rejected abuse. Production multilingual moderation and sustained limits remain unverified. |
| M6 · Commentary and questions | Partial | Real batches and grounded question probes succeeded. Commentary is delayed, some lines needed retries, and a continuous 24-hour quota test remains open. |
| M7 · Responsive experience | Partial | Recorded browser checks span 320–1440 px. Full WCAG 2.2 AA, assistive technology and interaction latency reviews remain open. |

## Competition endpoint audit

The [repository brief](docs/SPEC.md#L320-L440) lists ten HTTP operations and one native WebSocket endpoint. Their methods and names match the [HTTP contract](docs/openapi.json), [authentication routes](apps/api/auth.ts), [match routes](apps/api/index.ts) and [socket handler](apps/api/socket.ts) for the sole supported match. Substitute **demo** for `:id` or `id` and a nonnegative sequence number for `seq`. The server registers literal match paths for `demo`. Other IDs are unsupported.

| Method | Required path |
| --- | --- |
| GET | `/api/health` |
| POST | `/api/auth/signup` |
| POST | `/api/auth/login` |
| GET | `/api/matches` |
| GET | `/api/matches/:id/balls?since=seq` |
| POST | `/api/matches/:id/predictions` |
| GET | `/api/matches/:id/leaderboard` |
| POST | `/api/matches/:id/chat` |
| POST | `/api/matches/:id/ask` |
| POST | `/api/matches/:id/simulate` (owner only) |
| WebSocket | `/ws?matchId=id&since=seq` |

This was a source-level route check. It did not exercise production writes or simulator controls.

## Production deployment

As verified on 27 December 2026, Vercel serves the web app, API and WebSocket endpoint. A private Docker container on an Azure VM runs the simulator independently of browser traffic. Both runtimes share Neon PostgreSQL and Upstash Redis.

**Hosting window** — The protected Azure trial expires on 25 January 2027 at 17:36 UTC. Continuous simulation from 26 through 31 January has no verified replacement host. Vercel alone cannot guarantee background timers during idle periods.

See [competition evidence](docs/M1-M7-COMPLIANCE.md) and [operations](docs/RUNBOOK.md). Apply all three migrations with `npm run db` and regenerate Prisma with `npx prisma generate` before starting the updated server. Stop local processes using the Prisma DLL before regeneration on Windows. Run the persistent Node service for independent simulation. A frozen serverless instance cannot guarantee the timer runs continuously.

### Owner access

Supply an unused `ADMIN_EMAIL` and a unique strong `ADMIN_PASSWORD` via a trusted secret manager to a single authorized process. Run `npx tsx apps/api/admin.ts` against the intended database and remove the provisioning variables from the process environment. The command creates a new administrator and never promotes an existing fan. Sign in at `/admin`. Never put passwords on a command line or in Git.

The dashboard shows paged users, successful logins since migration, simulator controls and health. Daily figures use UTC. Older registration dates are unknown. Socket counts and AI counters are per process. Restrict audit access to operators and review login events after 90 days for approved disposal. No automatic deletion is enabled.

## Local setup

Use Node.js 22, npm and Docker Compose. On first setup, copy [.env.example](.env.example) to .env. Replace both database password placeholders with the same random value and set an independent random JWT_SECRET. Keep .env private. See the [runbook](docs/RUNBOOK.md) for secret generation, admin provisioning and verification.

~~~sh
docker compose up -d
npm ci
npx prisma generate
npm run db
npm run build
npm start
~~~

Open [the match centre](http://localhost:3000). Fastify serves the UI, API and WebSocket endpoint from the same origin. PostgreSQL stores match history and accounts. Redis distributes updates and supports rate limiting.

## AI usage log

| Tool | Use during development and operation | Validation and limits |
| --- | --- | --- |
| OpenAI Codex | Assisted with implementation, debugging, frontend refinement, tests, deployment checks, documentation and this audit. | Development assistance only. The application does not call Codex to generate match content. The acceptance record distinguishes isolated tests from public observations. |
| Google Gemini 3.1 Flash Lite · commentary | The server sends delivery facts in batches of up to 120 and checks returned sequence numbers, player names and results. | On 27 December one 120-line batch was stored within 5.198 seconds of reservation. Individual deliveries waited 9.266–333.780 seconds. Later omissions prompted stricter validation and two further 120-line probes. |
| Gemini · moderation | Classifies chat after local checks. | Posting requires an explicit safe verdict. Unavailable moderation pauses posting. |
| Gemini · Ask the Match | Classifies supported question intents. | Server code computes answers from match data. Supported deterministic answers can work without Gemini. |

The reported free tier allows 500 requests per day. The application budgets 340 for commentary, 90 for moderation and 60 for questions, including retries. At maximum simulated volume, 294 perfectly filled batches would cover one day. Actual usage depends on partial batches and retries.

Production uses Gemini 3.1 Flash Lite. Scores appear before batched AI commentary. The app labels factual delivery summaries while generation is pending or unavailable. See [Gemini integration](ARCHITECTURE.md#gemini-integration) for timing and quota limits.

For local development, set `AI_KEY` and an approved Gemini `AI_MODEL` in the ignored `.env` and restart. The API pins the Gemini endpoint. Without a key, supported match questions use deterministic calculations and chat posting stays paused when moderation is unavailable.

- [Verification record](docs/PROGRESS.md)
- [Competition walkthrough](docs/WALKTHROUGH.md)
- [OpenAPI contract](docs/openapi.json)
- [Outstanding work](docs/TASKS.md)
- [MIT license](LICENSE)
