# Krikbuzz Live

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

Without AI_KEY, commentary uses labeled facts and supported match questions use deterministic calculations. Chat posting stays paused when moderation is unavailable. Configure AI_KEY, AI_MODEL and AI_URL in .env and restart to enable provider calls. Live provider verification is pending.

Public deployment is pending. Production requires an approved always-on host, DNS, TLS, persistent storage and monitoring. See the [deployment guide](docs/RUNBOOK.md#production).

- [Verification record](docs/PROGRESS.md)
- [Competition walkthrough](docs/WALKTHROUGH.md)
- [OpenAPI contract](docs/openapi.json)
- [Outstanding work](docs/TASKS.md)
- [MIT license](LICENSE)
