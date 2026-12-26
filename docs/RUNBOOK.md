# Krikbuzz Live operations

## Local Windows

Use Node 22.12 or compatible newer 22, npm and Docker Compose. From the repository root, keep the generated ignored .env. On a fresh machine copy .env.example to .env, generate two independent secrets with node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" twice, set DB_PASSWORD and the same password in DATABASE_URL, then set JWT_SECRET. Do this before first database initialization. Never check in credentials. The Redis URL and ORIGIN defaults are for local use.

```powershell
docker compose up -d
npm ci
npx prisma generate
npm run db
npm run build
npm start
```

Open http://localhost:3000 with that exact hostname for WebSocket origin matching. Fastify serves both the UI and API. Rebuild after UI changes and restart after server changes. /api/health checks liveness. /api/ready queries both stores. The local simulator runs as long as the process is running.

To create a new admin, use a new address. The script cannot promote existing accounts. Use a private terminal.

```powershell
$env:ADMIN_EMAIL = Read-Host 'Admin email'
$env:ADMIN_PASSWORD = (Get-Credential -UserName $env:ADMIN_EMAIL -Message 'Choose a long unique password').GetNetworkCredential().Password
try { node --import tsx apps/api/admin.ts } finally { Remove-Item Env:ADMIN_PASSWORD,Env:ADMIN_EMAIL }
```

Sign in and open the account menu to pause or resume. Signup always creates a fan. Email ownership is unverified. Bearer sessions last eight hours, are kept in sessionStorage, and expire locally on 401. Use a dedicated origin.

## AI

Use the ignored AI_KEY and a Gemini AI_MODEL with confirmed free capacity. Restart after configuration. The server pins the Google endpoint. Confirm availability, data retention, residency, cost and capacity with the provider before enabling. Questions and messages are sent for classification and commentary uses match facts. No email or password is sent. Without credentials the server rejects chat with 503 following local abuse rejection, answers known intents locally and stores factual commentary. Invalid output fails closed. Gemini 3.1 Flash Lite processes up to 120 deliveries per asynchronous request. A partial batch becomes eligible after six minutes. Until validation succeeds viewers see Facts. Invalid lines stay eligible. Apply migration 003 before enabling. PostgreSQL reserves 340 daily commentary attempts, 90 moderation attempts and 60 question attempts using Pacific dates. This leaves ten of the 500 project calls unused. All retries count. The rolling minute ceiling is 14 calls per 61 seconds. A full batch reserves 100 seconds between commentary starts and a partial batch needs a 300-second gap. At 35,266 balls per day the full-batch requirement is 294 calls, leaving 46 for catch-up, retries and partial batches. Quota exhaustion pauses moderation and leaves unresolved commentary in PostgreSQL. Interactive classification gets two six-second attempts and commentary gets a 90-second timeout. Confirm generation even when model discovery succeeds. Verify the expiration of each credit lot in Microsoft.Consumption before provisioning. An enabled subscription alone does not guarantee coverage.

## Verification

Run npm run check, npm run lint, npm test, npm run build and npm audit. With a running development instance and at least five balls, run node tests/integration/api.mjs, node tests/load/socket.mjs and npm run e2e. Edge is used locally and Playwright Chromium on CI. Integration and browser tests write fan accounts and picks. Use a test database. The recovery script node tests/integration/recovery.mjs creates a separate timestamped QA schema on local PostgreSQL, uses Redis DB 14 and loopback ports 3078–3079, and leaves the test schema intact. It simulates the AI provider. Avoid running against a production environment. The load test accepts TEST_URL and compares wall clocks, so remote machines need synchronized clocks.

## Production

Use deploy/prepare-vm.ps1 in plan mode first. Supply Provider Azure, the Students subscription ID as Account, a verified eligible region as Location, OperatorIP and PublicKey. For fallback use Provider Google, the trial project ID and an eligible zone. The script prints the commands unless Activate is supplied. Neither plan checks the account automatically. Before activation verify the subscription type, spending protection, VM capacity, quota and expiry in the provider portal. Record the remaining credit and the all-in estimate in the same currency including VM hours through February 1, disk, public IPv4, backup storage and egress. Supply these as Credit, EstimatedTotal and ValidUntil with TrialProtectionVerified only after verification. Activate one provider only.

Both plans target Ubuntu 24.04 and a 32 GB disk. Use a fresh host, install Docker Engine and the Compose plugin, copy the verified release without development secrets, and set the DNS record for DOMAIN. Configure the host secrets separately with owner-only file permissions. Verify storage, backups and restore before cutover. Keep Vercel running on its own data until verified. Never point the active VM and Vercel writers at the same database. For a stateful transfer, fence writes, take and verify a final snapshot, restore to the VM, compare match sequence and account counts, then start one writer. Do not resume the old writer after a failed cutover until divergent writes are reconciled.

Requires an approved always-on Docker host with persistent storage, DNS, external uptime monitoring, backups and coverage through 31 January 2027. Sleeping services break the simulator. Neither hosting nor an external account has been provisioned. Do not reuse development secrets or data. On the authorized host set .env as above plus DOMAIN to the public DNS hostname without scheme. Point DNS at the host. Allow 80 and 443 to Caddy. Use Compose supporting !reset. The overlay removes database and Redis host ports. Use an independent project name to isolate the production volume.

```sh
docker compose -p krik-prod -f docker-compose.yml -f compose.production.yml config -q
docker compose -p krik-prod -f docker-compose.yml -f compose.production.yml up -d --build
docker compose -p krik-prod -f docker-compose.yml -f compose.production.yml ps
```

Caddy handles TLS and WSS forwarding. The app deploys migrations before listening. Provide ADMIN_EMAIL and ADMIN_PASSWORD via the host secret environment only for the one-time command docker compose -p krik-prod -f docker-compose.yml -f compose.production.yml exec -e ADMIN_EMAIL -e ADMIN_PASSWORD app node --import tsx apps/api/admin.ts and clear them immediately. Confirm HTTPS, WSS replay and admin access. Schedule encrypted database backups, restore drills, disk and provider quota alerts, and external readiness and sequence advancement checks. Do not expose the app directly with TRUST_PROXY enabled. A Docker restart policy recovers process exits, not all unhealthy states.

## API choices

See openapi.json. Matches return a snapshot array, leaderboard and chat return arrays, and a prediction returns the saved row. Only demo exists. REST replay streams all deliveries after since through the initial committed sequence in ascending order. Database reads use pages of 256. WebSocket uses /ws?matchId=demo&since=0. Over numbers in picks are one-based. The server offers only the next eligible over. The first attempt locks the over, even for illegal balls. A partial final over settles on its actual runs. Unstarted overs are unscored. Ten points for exact and three for either adjacent bucket is provisional and centralized in packages/shared. Rankings reset per cycle and show the top 500. Teams, players and scorecards are embedded in the current Match state and immutable delivery facts retain cycle history. All generated dismissals are bowled. No-balls and wides only carry a single extra. Byes and leg byes are singles. This intentionally models a subset of events.

## Continuous Azure worker

The separate VM runs the release image without published ports. Vercel remains the web origin. Both instances use the same PostgreSQL row lock, due time and provider reservations. Keep Redis on TLS. Use the existing production database and run migrations once through the release pipeline. Start the worker with the image command overridden to node --import tsx apps/api/index.ts, a private signing secret and restart policy unless-stopped. Check container health through Azure Run Command. Compare stored delivery timestamps over 61 seconds without web requests. Check database compute, storage and Redis command allowances separately from VM credits. Before trial expiry, arrange protected continuation or a verified replacement. Stopping the VM alone leaves only traffic-dependent simulation.
