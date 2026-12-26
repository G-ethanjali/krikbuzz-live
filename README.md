# Krikbuzz Live

Release status on 26 December 2026 remains provisional. The public preview requires a persistent replacement for continuous simulation. See the latest acceptance record before demonstrating provider features.

See [competition evidence](docs/M1-M7-COMPLIANCE.md) and [operations](docs/RUNBOOK.md). Apply all three migrations with `npm run db` and regenerate Prisma with `npx prisma generate` before starting the updated server. Stop local processes using the Prisma DLL before regeneration on Windows. Run the persistent Node service for independent simulation. A frozen serverless instance cannot guarantee the timer runs continuously.

### Owner access

Supply an unused `ADMIN_EMAIL` and a unique strong `ADMIN_PASSWORD` via a trusted secret manager to a single authorized process. Run `npx tsx apps/api/admin.ts` against the intended database and remove the provisioning variables from the process environment. The command creates a new administrator and never promotes an existing fan. Sign in at `/admin`. Never put passwords on a command line or in Git.

The dashboard shows paged users, successful logins since migration, simulator controls and health. Daily figures use UTC. Older registration dates are unknown. Socket counts and AI counters are per process. Restrict audit access to operators and review login events after 90 days for approved disposal. No automatic deletion is enabled.

**Every Ball. Every Moment.** Follow a simulated T20 match with a live scorecard, ball-by-ball commentary, native WebSocket replay and runs per over. Anyone can watch. Signed-in fans can predict over totals, track leaderboard points, ask match questions and participate in moderated chat.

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

## AI and public availability

Without AI_KEY, commentary uses labeled facts and supported match questions use deterministic calculations. Chat posting stays paused when moderation is unavailable. Set AI_KEY and an approved Gemini AI_MODEL in the ignored .env and restart. The API pins the Gemini endpoint and ignores legacy AI_URL values. Live provider verification is pending.

Public deployment is pending. Production requires an approved always-on host, DNS, TLS, persistent storage and monitoring. See the [deployment guide](docs/RUNBOOK.md#production).

- [Verification record](docs/PROGRESS.md)
- [Competition walkthrough](docs/WALKTHROUGH.md)
- [OpenAPI contract](docs/openapi.json)
- [Outstanding work](docs/TASKS.md)
- [MIT license](LICENSE)
