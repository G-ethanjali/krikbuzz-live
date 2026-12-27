<div align="center">

# Krikbuzz Live

**Every ball. Every moment.**

Follow a simulated T20 chase ball by ball, compare innings and predict the next over.

[**Open live application**](https://krikbuzz-live-chi-ecru.vercel.app/) · [Architecture](ARCHITECTURE.md) · [API specification](docs/openapi.json)

React & TypeScript · Fastify · PostgreSQL · Redis · WebSockets · Gemini

</div>

---

## Overview

Jaipur Falcons and Kochi Tides play a repeating T20 simulation under match ID `demo`. Anyone can follow the score, commentary and charts. Sign in to predict over totals, join moderated chat or ask questions about the match.

## Experience

| Match centre | Fan zone |
| --- | --- |
| Live scoreboard and ball-by-ball commentary | Next-over predictions |
| Detailed batting and bowling scorecards | Automatically scored leaderboard |
| Worm chart, Manhattan chart and run-rate progression | Real-time fan chat with AI moderation |
| Chase meter and clearly labelled win estimates | Ask the Match: grounded cricket Q&A |
| Player and match search, navigation and alerts | Fan accounts and protected administration |

## Screenshots

These captures show different moments in the same simulated chase.

### Dashboard

![Kochi Tides at 47/3 chasing Jaipur Falcons’ 177/8, with a batting panel and worm chart](docs/screenshots/dashboard.png)

*Follow the chase alongside recent deliveries and commentary.*

### Match Centre

![Kochi at 47/4 with three run ranges in the Predict the Over panel](docs/screenshots/match-centre.png)

*Review the latest wicket and choose a scoring range before the next over begins.*

### Analytics

![Worm and Manhattan charts beside the chase meter and run-rate graph](docs/screenshots/analytics.png)

*Compare the two innings and see how the required scoring pace changes.*

### Fan Chat

![Message history and sign-in prompt beside the current batters and chase meter](docs/screenshots/fan-chat.png)

*Read the conversation while following the match. Sign in to post a message.*

## Architecture

```mermaid
flowchart TD
    Fan["Fan browser"] <-->|HTTPS / WebSocket| API["Web app + API / Vercel"]
    Worker["Independent simulator / Azure"] --> DB[("PostgreSQL")]
    Worker --> Redis[("Redis")]
    API <--> DB
    API <--> Redis
    API --> AI["Gemini API"]
    Worker -. "Asynchronous AI processing" .-> AI
```

PostgreSQL is the source of truth for match state and delivery history. Redis distributes updates and supports rate limiting. The simulator produces sequenced deliveries independently of website traffic. The API reads persisted match state, and real-time events are distributed to connected clients. A reconnecting fan supplies the last received sequence number; the server replays missed deliveries in order before continuing with live events.

AI is deliberately separated from the scoring path: a deterministic delivery update is available even when AI commentary is still pending. Chat moderation and match questions use the provider only within configured safeguards.

For the full data model, replay design, service boundaries and scaling trade-offs, see **[ARCHITECTURE.md](ARCHITECTURE.md)**.

## Technology stack

| Layer | Technology |
| --- | --- |
| User interface | React, TypeScript, Vite, Tailwind CSS |
| Server | Node.js, Fastify, native WebSockets via `ws` |
| Persistent storage | PostgreSQL, Prisma |
| Event distribution | Redis |
| AI | Google Gemini |
| Hosting | Vercel, Azure, managed PostgreSQL and Redis |
| Tooling and testing | Docker Compose, GitHub Actions, Vitest, Playwright |

## Run locally

### Prerequisites

- Node.js 22 and npm
- Git
- Docker Desktop or Docker Engine with Compose
- A Gemini API key for genuine AI features (optional for basic local score viewing)

Clone the repository and install dependencies:

```bash
git clone https://github.com/G-ethanjali/krikbuzz-live.git
cd krikbuzz-live
npm ci
```

Create the local environment file from the template if it does not already exist:

```powershell
# Windows PowerShell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

```bash
# Bash / macOS / Linux
[ -f .env ] || cp .env.example .env
```

### Environment configuration

Use [`.env.example`](.env.example) as the authoritative list of supported settings.

| Setting | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | Independent, strong signing secret of at least 32 characters |
| `AI_KEY` | Private Gemini credential |
| `AI_MODEL` | Supported Gemini model selected by the existing configuration |

Replace `DB_PASSWORD` and the password in `DATABASE_URL` with the same random hexadecimal value. Generate a separate `JWT_SECRET`. Run this command twice to obtain independent values.

```bash
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Keep `.env` private. Leave `ORIGIN` at `http://localhost:3000` for local WebSocket connections. Without Gemini credentials, scoring continues, supported questions use deterministic calculations and chat posting pauses when moderation is unavailable.

Start the data services and application:

```bash
docker compose up -d
# Wait for PostgreSQL to accept connections before migrating.
docker compose exec db pg_isready -U postgres -d krik
npx prisma generate
npm run db
npm run build
npm start
```

Open **[http://localhost:3000](http://localhost:3000)**. See [the runbook](docs/RUNBOOK.md) for database migrations, owner provisioning, production configuration and recovery instructions.

### Test logins

| Access level | How to try it |
| --- | --- |
| Guest | Open the live link and browse the match, scorecard and analytics without signing in. |
| Fan | Select **Sign in** → **New fan? Sign up**. Enter a display name (2–50 characters), an unused email address and a unique password (8–128 characters). |
| Admin | Use a privately provisioned owner account at `/admin`. Follow the runbook to provision an authorized administrator locally. |

No shared production passwords or privileged credentials are published.

## API contract

All protected requests use `Authorization: Bearer <token>`. The supported match ID is `demo`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service health |
| POST | `/api/auth/signup` | Register a fan |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/matches` | List matches |
| GET | `/api/matches/:id/balls?since=<seq>` | Retrieve missed deliveries |
| POST | `/api/matches/:id/predictions` | Submit an over prediction |
| GET | `/api/matches/:id/leaderboard` | Retrieve rankings |
| POST | `/api/matches/:id/chat` | Submit a chat message |
| POST | `/api/matches/:id/ask` | Ask a match question |
| POST | `/api/matches/:id/simulate` | Admin-only simulation control |

**WebSocket:** `/ws?matchId=demo&since=<seq>` · sequenced JSON delivery events with `type: "ball"`.

Prediction buckets are `0-5`, `6-10` and `11+`. Predictions lock at the first delivery of the selected over. The correct bucket earns 10 points. An adjacent bucket earns 3. Chat is limited to five messages per ten seconds, and abusive messages receive HTTP 422. See [OpenAPI](docs/openapi.json) for request and response details.

## Security and reliability

- Server-side fan and admin authorization, protected owner operations and login auditing.
- Password hashing, signed authentication tokens, server-side validation and secret isolation.
- Persistent sequences, ordered replay and duplicate handling across reconnects.
- Persistent predictions with one selection per fan per over and automatic settlement.
- AI moderation with fail-closed behavior when moderation cannot be completed.
- Grounded AI answers use stored cricket facts and refuse unsupported questions.

## Feature status

These results summarize the [acceptance record](docs/M1-M7-COMPLIANCE.md) as of 27 December 2026.

| Milestone | Status | Evidence and remaining limits |
| --- | --- | --- |
| M1 · Authentication and roles | Partial | Isolated tests covered signup, login, invalid tokens and owner restrictions. Private production owner sign-in and dashboard verification remain open. |
| M2 · Continuous scoring | Passed sampled checks | The Azure worker advanced 23 deliveries in 61.7 seconds without viewer traffic and recovered after restart. Public scoring checks covered 263 deliveries across innings and cycle changes. Hosting through 31 January remains unconfirmed. |
| M3 · WebSocket delivery and replay | Passed on retest | A 50-client public run recorded an estimated 419 ms p95 and 481 ms maximum. Ordered WSS replay covered 1,050 deliveries. An earlier 3,557 ms outlier remains unexplained. |
| M4 · Predictions and leaderboard | Partial | Public duplicate protection passed. Locking, settlement and leaderboard checks passed in isolation. A complete hosted settlement journey remains unconfirmed. |
| M5 · Moderated chat | Partial | Isolated persistence and burst-limit checks passed. Real Gemini probes accepted friendly text and rejected abuse. Production multilingual moderation and sustained limits remain unverified. |
| M6 · Commentary and questions | Partial | Real batches and grounded question probes succeeded. Commentary is delayed, some lines needed retries, and a continuous 24-hour quota test remains open. |
| M7 · Responsive experience | Partial | Recorded browser checks span 320–1440 px. Full WCAG 2.2 AA, assistive technology and interaction latency reviews remain open. |

## Engineering and validation

```bash
npm run build
npm run lint
npm test
```

GitHub Actions also runs integration, security, database recovery, WebSocket and browser checks through the existing workflow.

For local integration and recovery checks, follow the [runbook](docs/RUNBOOK.md) with an isolated test database.

- [Development progress and test evidence](docs/PROGRESS.md)
- [M1–M7 compliance report](docs/M1-M7-COMPLIANCE.md)
- [Competition walkthrough](docs/WALKTHROUGH.md)
- [GitHub Actions](https://github.com/G-ethanjali/krikbuzz-live/actions)

## AI usage log

| Tool | Usage | Verification and safeguards |
| --- | --- | --- |
| OpenAI Codex / ChatGPT | Development assistance, implementation, test support, debugging and documentation | Changes reviewed through builds, automated tests, monitoring and manual application checks |
| Gemini | Ball commentary, chat moderation and match Q&A | Asynchronous commentary, stored-data grounding, response validation, quota controls and factual fallbacks |

AI does not determine runs, wickets or the official match state. Live scores come from the persistent simulator. See [development progress](docs/PROGRESS.md) for detailed test history.

## Limitations and next steps

- The current product follows one continuously simulated match, rather than real-world sports feeds.
- AI commentary can arrive after the score update due to batching, retries and provider limits. A full sustained daily quota test has not been established.
- Win probability is an estimate, not a guaranteed outcome.
- Trial hosting and managed database/Redis quotas limit continuous availability. The recorded Azure trial ends on 25 January 2027. Hosting through 31 January remains unconfirmed.
- Larger-scale capacity, comprehensive accessibility certification and optional offline/push features require further validation or development.

## Documentation

[Architecture](ARCHITECTURE.md) · [API specification](docs/openapi.json) · [Runbook](docs/RUNBOOK.md) · [Compliance](docs/M1-M7-COMPLIANCE.md) · [Walkthrough](docs/WALKTHROUGH.md)

## License

Licensed under the [MIT License](LICENSE).

---

<div align="center">

**Krikbuzz Live** — Built by Gundapu Geethanjali

[Live application](https://krikbuzz-live-chi-ecru.vercel.app/) · [GitHub repository](https://github.com/G-ethanjali/krikbuzz-live)

</div>
