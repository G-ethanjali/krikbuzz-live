# Krikbuzz Live architecture

Krikbuzz Live simulates one repeating T20 match (`demo`). PostgreSQL holds the authoritative score and delivery history. A spectator can join mid-match using a snapshot and a sequence number. Neither an open browser nor a successful AI request is required to advance play.

## Production topology

```mermaid
flowchart TB
  Fan["Browser · React SPA"]
  subgraph Vercel
    Web["Vite static assets"]
    API["Fastify · HTTP and native ws"]
  end
  subgraph Azure
    Worker["Private Docker container · simulator and commentary"]
  end
  DB[("Neon PostgreSQL")]
  Redis[("Upstash Redis")]
  AI["Google Gemini"]
  Fan -->|HTTPS| Web
  Fan <-->|HTTPS and WSS| API
  API <-->|Prisma| DB
  Worker <-->|Prisma| DB
  API <-->|Pub/Sub and rate limits| Redis
  Worker -->|Publish updates| Redis
  API <-->|Moderation, questions and commentary| AI
  Worker <-->|Commentary| AI
```

The two runtimes run the same API code. They coordinate through shared storage. Public requests go to Vercel. The Azure container needs no public application port.

## Code and deployment

The npm workspaces use TypeScript and Node.js 22.

| Component | Implementation |
| --- | --- |
| [Web client](apps/web) | React, Vite, Tailwind CSS and TanStack Query render the Sunset Luxe dashboard, match centre, analytics and administrative views. |
| [API](apps/api/index.ts) | Fastify handles HTTP, Zod validates inputs, and the `ws` library handles native WebSocket upgrades. |
| [Cricket engine](packages/cricket-engine) | Computes deliveries, innings transitions and prediction windows. [Shared code](packages/shared) defines types, buckets and points. |
| [Persistence](apps/api/store.ts) | Prisma accesses PostgreSQL. Redis Pub/Sub distributes wake-ups and UI updates across processes. Redis also supports request limits. |

**Vercel.** The [routing rules](vercel.json) serve `apps/web/dist`, rewrite `/admin` to the SPA and route `/api/*` and `/ws` through [the function entry point](api/server.mjs). The [build script](scripts/vercel-build.sh) generates Prisma Client, builds the app and bundles the Node server with esbuild. Production builds run the database migration command using the unpooled database URL. The configured function duration is 300 seconds. Clients must tolerate disconnects.

**Azure.** The deployment verified on 27 December 2026 uses an Ubuntu 24.04 ARM VM in Central US (Standard_B2pts_v2). Docker runs the persistent backend with an `unless-stopped` restart policy. A GitHub-triggered Vercel build does not update this container. Its release is separate. The VM uses the same managed database and Redis service as Vercel. Local Docker Compose services are separate from production.

## From delivery to screen

1. [The server](apps/api/index.ts) schedules a simulation check every 200 ms. [The store](apps/api/store.ts) locks the match row with `SELECT ... FOR UPDATE` inside a transaction and checks whether play is running and due. This lets multiple processes check the clock safely.
2. The engine advances the innings. Wides and no-balls generate delivery records without consuming a legal ball. The match sequence increases across innings and repeat cycles.
3. The transaction writes the ball, settles any closing over, updates the match snapshot and sets the next due time about 2.45 seconds ahead. After commit, the process publishes a Redis wake-up and, when appropriate, a leaderboard update.
4. Connected servers read committed balls and send them to subscribers. The [web client](apps/web/live.ts) also refreshes the match snapshot every six seconds and recent ball history every 30 seconds. Commentary runs independently of scoring.

## WebSocket replay

A browser with snapshot sequence 81 opens `/ws?matchId=demo&since=81`. The first expected delivery is 82. The [socket handler](apps/api/socket.ts) maintains a cursor per subscriber. Each flush captures the current match sequence and reads up to 256 balls in ascending order above the cursor and through that captured sequence. Subscribers at the same cursor share a page read during the flush.

The cursor advances after each send. A missing sequence closes the connection. The browser ignores duplicates and reconnects on gaps with backoff. Redis wake-ups trigger a flush, and a 200 ms poll provides recovery when a wake-up is lost. HTTP clients can also request `/api/matches/demo/balls?since=81`.

Only deliveries have this ordered replay guarantee. Chat, leaderboard and commentary notifications are transient. Clients recover their persisted contents through HTTP reads. A commentary update changes an existing ball without allocating a new delivery sequence.

## Database and access control

The [Prisma schema](prisma/schema.prisma) separates the current `Match` snapshot from `Ball` history keyed by match and sequence. `Pick` stores each prediction and settlement. `Chat` stores accepted messages. `User`, `LoginEvent` and `AdminAudit` support identity, successful login history and administrative auditing. `AiAttempt` records provider reservations across restarts.

[Authentication](apps/api/auth.ts) hashes passwords with Argon2 and issues eight-hour HS256 JWTs with issuer `krik` and audience `fans`. Protected requests verify the token and load the user by subject from PostgreSQL. Public registration creates fans. The [owner provisioning command](apps/api/admin.ts) requires an unused email. The [dashboard API](apps/api/dashboard.ts) checks administrator privileges on the server.

## Predictions and leaderboard

The server checks the eligible upcoming over against locked match state. The first delivery locks that over, including an extra. The composite key permits one pick per user, match, cycle, innings and over. Duplicate submissions return HTTP 409.

At over closure, the actual total falls into **0–5**, **6–10** or **11+**. An exact pick earns 10 points, an adjacent bucket earns 3 and the remaining case earns 0. The leaderboard aggregates settled picks for the current cycle, sorting by points, exact picks and then user ID, with a 500-row limit.

## Gemini integration

The feed uses the stored AI flag and commentary text to label each delivery. With no text yet, it shows the bowler and batter while commentary is pending. A stored fallback remains a factual ball update. The provider status describes the responding API process and does not prove that a particular answer used Gemini or that the worker has quota remaining.

[The AI adapter](apps/api/ai.ts) calls Google's OpenAI-compatible endpoint from the server. Production uses `gemini-3.1-flash-lite`.

- **Commentary** starts with a factual summary. The worker selects up to 120 pending deliveries in sequence order. A smaller batch becomes eligible once its oldest delivery has waited six minutes. The adapter checks sequence identity, player names, result text and permitted wording before storing generated lines. Unaccepted deliveries remain eligible for later processing.
- **Chat** applies local checks and a Redis limit of five messages per ten seconds. Moderation requires an explicit `SAFE` verdict. A block rejects the message and unavailable moderation prevents posting.
- **Ask the Match** uses intent classification and computes supported answers from match data. Deterministic answers remain available for supported questions without a provider response.

[Quota accounting](apps/api/quota.ts) uses a [PostgreSQL reservation function](prisma/migrations/003_ai_attempts/migration.sql) before provider calls. Failed attempts and retries consume reservations. The shared limit is 14 attempts per 61 seconds. Daily ceilings reset on Pacific time and allocate 340 attempts to commentary, 90 to chat and 60 to questions. This leaves 10 of the reported 500 daily requests unallocated. Commentary reservations have minimum spacing of 100 seconds for full batches and 300 seconds for partial batches.

## Scalability and availability limits

- The match row serializes writes for one fixture. More API instances can serve readers but cannot accelerate that match. Delivery history grows across cycles.
- Each socket process caps clients at 500 and checks for more than 512 KiB of buffered output. Many distinct replay cursors increase database reads. Redis loss can delay notifications even when ball replay works.
- At 35,266 deliveries per day, full batching needs about 294 calls before retries or partial batches. Filling a batch can take nearly five minutes before generation starts. Request accounting alone cannot guarantee token capacity, provider availability or a maximum delay.
- The single Azure VM provides continuous scheduling while Vercel is idle. The protected trial expires on **25 January 2027 at 17:36 UTC**. Coverage through 31 January remains unverified. A container restart policy cannot recover a disabled subscription.
