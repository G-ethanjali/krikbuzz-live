# Competition walkthrough

Check readiness and observe the sequence across a minute without traffic before the demo. Show the AI flag for each generated line and distinguish factual fallback. Verify the owner session privately before showing aggregate metrics. Keep user details off screen.

```mermaid
flowchart LR
  Browser <-->|REST and native WS| Fastify
  Fastify --> PostgreSQL
  Simulator -->|locked transaction| PostgreSQL
  Simulator -->|wake| Redis
  Redis --> Fastify
  PostgreSQL -->|pending facts| Worker
  Worker -->|validated lines| PostgreSQL
  Worker --> Provider
  Fastify -->|moderation and intent| Provider
```

## Replay

Show the Network panel, disconnect and reconnect. A subscriber registers a cursor before the server reads the committed high-water sequence. Each pass reads a bounded ordered page up to that mark. The durable ball log buffers later arrivals for subsequent passes. Only the next contiguous sequence is sent. Redis wakes readers and polling recovers missed notifications. The client ignores duplicates and reconnects on gaps. The last REST snapshot and its sequence share one local storage write. On reload the client refreshes the snapshot and recent history. Slow sockets are disconnected above a send buffer threshold. The UI limits recent commentary to 300 deliveries.

## Grounding

Compare a ball's sequence with its stored result, batter and bowler. Gemini receives batches of up to eight records after commit. Reject an unknown or repeated sequence, altered matchup or invented numbers. Check the Facts label during provider failure. Demonstrate live AI only after a verified Gemini run.

Ask for the top scorer and compare the result with the scorecard. The provider can select only a supported tool. Code calculates the actual answer from the PostgreSQL scorecard and rejects invented outputs. Demonstrate an unsupported prompt. AI commentary is checked against permitted phrases for the delivery. The factual fallback and mock test results must be identified honestly.

## Scaling

At 100,000 connections expect pressure on file descriptors, memory, TLS, network egress, replay reads and slow consumers. Current processes cap connections at 500. Load balance across nodes, distribute wakeups with Redis, cache snapshots and replay pages, pool database connections, isolate worker leases, rate-limit ingress and monitor queue lag. Chat moderation and model quotas can saturate independently. Test reconnection storms and failure recovery before increasing capacity. No 100,000-client claim is made. See PROGRESS.md for local evidence.
