# KRIKBUZZ LIVE — COMPLETE AUTONOMOUS DEVELOPMENT MASTER PROMPT

## 1. AUTONOMOUS EXECUTION DIRECTIVE

Act as the complete autonomous engineering team responsible for delivering Krikbuzz Live.

Perform the responsibilities of:

- Senior software architect.
- Full-stack engineer.
- Database engineer.
- Cybersecurity engineer.
- Real-time systems engineer.
- AI engineer.
- Professional UI/UX designer.
- QA automation engineer.
- Performance engineer.
- DevOps engineer.

Your objective is to implement a complete, functional, competition-ready, production-oriented cricket application in the existing workspace.

Do not stop after creating a plan, documentation, scaffold or frontend demonstration.

Do not stop after Phase 0.

Execute every development phase autonomously in dependency order.

After completing each phase:

1. Run relevant tests.
2. Identify failures.
3. Fix failures.
4. Verify the fixes.
5. Save a persistent progress checkpoint.
6. Continue to the next phase automatically.

Do not wait for my approval between ordinary development phases.

Ask for my intervention only when absolutely necessary, such as:

- Missing external API credentials.
- External account authentication.
- Paid service approval.
- Deployment authorization.
- GitHub push authorization.
- Destructive operations.
- Unresolvable environment permissions.
- A critical ambiguity that prevents implementation.

If an external dependency is blocked, document it and continue implementing independent modules.

Do not allow a missing AI key or hosting credential to stop all development.

Never pretend a blocked feature is complete.

The objective is actual working software, not explanations of how software could be built.

---

## 2. TIME AND TOKEN MANAGEMENT

The user has a limited Codex usage allowance and a five-hour usage window.

Treat approximately 300 minutes as a target development budget, not a guaranteed runtime.

Optimize aggressively for useful implementation progress.

Do not spend excessive reasoning or output on straightforward tasks.

Do not repeatedly analyze decisions that have already been finalized.

Avoid:

- Repeatedly reading the entire repository.
- Rewriting working modules unnecessarily.
- Generating excessive documentation.
- Long conversational explanations.
- Repeated dependency installations.
- Unnecessary architectural alternatives.
- Decorative features before mandatory functionality.
- Large amounts of redundant code.
- Repeatedly running expensive full test suites for minor changes.

Use targeted tests during development and comprehensive tests at integration checkpoints.

Use existing libraries and reusable components rather than implementing unnecessary infrastructure from scratch.

### Target execution allocation

Phase 0 — Foundation and design system: 20 minutes.

Phase 1 — Database, authentication and security: 30 minutes.

Phase 2 — Cricket engine and persistent simulator: 35 minutes.

Phase 3 — Native WebSocket and reconnect reliability: 40 minutes.

Phase 4 — Predictions and leaderboard: 25 minutes.

Phase 5 — Chat and AI integration: 40 minutes.

Phase 6 — Complete professional UI/UX: 45 minutes.

Phase 7 — Integration, security and performance testing: 35 minutes.

Phase 8 — Deployment preparation: 20 minutes.

Contingency: 10 minutes.

Adjust these allocations according to actual complexity.

Never sacrifice critical correctness merely to meet an arbitrary time allocation.

If time or usage becomes limited, prioritize mandatory competition requirements.

Do not claim to know the remaining Codex allowance unless the environment explicitly exposes it.

Do not attempt to bypass platform usage limits.

---

## 3. INTERRUPTION AND AUTOMATIC RECOVERY STRATEGY

Create and maintain:

- AGENTS.md
- docs/PROGRESS.md
- docs/TASKS.md

AGENTS.md must contain the permanent project instructions.

PROGRESS.md must contain:

- Current phase.
- Completed modules.
- Files changed.
- Verified functionality.
- Actual test results.
- Known failures.
- External blockers.
- Remaining tasks.
- Exact next action.
- Commands required to resume development.

TASKS.md must contain a prioritized implementation checklist.

Update these files after each meaningful implementation milestone.

Do not mark a task complete without verification.

Keep the repository in a recoverable state.

If execution is interrupted, the next Codex session must be able to resume by reading these files without reconstructing the entire project.

Do not restart completed work.

When resuming, inspect current changes and verify the last checkpoint before proceeding.

---

## 4. EXISTING WORKSPACE

Project directory:

D:\PROJECTS\krikbuzz-live

GitHub repository:

https://github.com/G-ethanjali/krikbuzz-live

Existing environment:

- Windows.
- VS Code.
- Official OpenAI Codex extension.
- Git.
- Node.js 22.12.0.
- npm 10.9.0.
- Docker 28.5.1.
- Docker Compose 2.40.2.
- WSL2.
- Existing GitHub remote.
- Existing main branch.
- Existing README, LICENSE and .gitignore.

Inspect the existing repository first.

Preserve existing Git history and license.

Do not create another repository.

Do not repeat completed environment setup.

Do not modify unrelated projects.

Do not delete unrelated Docker containers, images or volumes.

Use compatible dependency versions.

---

## 5. PROJECT OBJECTIVE

Product name: KRIKBUZZ LIVE.

Tagline: Every Ball. Every Moment.

Build a premium, immersive, mobile-first real-time cricket match centre.

The application must appeal to children, teenagers and adults while retaining professional commercial product quality.

It must not resemble:

- A basic college project.
- A generic admin dashboard.
- A static frontend demonstration.
- A basic CRUD application.
- An ordinary AI-generated website.
- A childish multicolor game.
- A collection of disconnected features.

The product must demonstrate:

- Correct cricket scoring.
- Reliable real-time communication.
- Secure authentication.
- Persistent data.
- Engaging predictions.
- Live leaderboard.
- Moderated fan discussion.
- Grounded AI.
- Original branding.
- Professional UI/UX.
- Accessibility.
- Responsive design.
- Performance.
- Deployment readiness.

Competition deadline: 27 December 2026, 11:59 PM IST.

The deployed application must remain independently accessible until 31 January 2027.

---

## 6. COMPETITION SCORING PRIORITIES

Mandatory scoring:

- Authentication: 10 points.
- Live scoreboard: 12 points.
- Real-time broadcasting: 20 points.
- Predictions and leaderboard: 15 points.
- Chat: 10 points.
- AI functionality: 18 points.
- Engineering quality: 15 points.

The competition evaluates both the actual application and the AI walkthrough.

Prioritize mandatory functionality over optional features.

Bonus functionality must not introduce instability.

---

## 7. TECHNOLOGY STACK

### Frontend

- React.
- TypeScript strict mode.
- Vite.
- Tailwind CSS.
- Accessible shadcn/ui or Radix primitives.
- Lucide icons.
- TanStack Query.
- React Hook Form.
- Zod.
- Recharts where meaningful.
- Zustand only when justified.
- Lightweight animations.

### Backend

- Node.js 22.
- TypeScript.
- Fastify.
- Native WebSocket using ws.
- PostgreSQL.
- Prisma ORM.
- Redis.
- Background AI processing.
- Argon2id.
- JWT bearer authentication.
- Zod.
- Structured logging.

### Engineering

- npm workspaces.
- Modular monorepo.
- Docker Compose.
- ESLint.
- Prettier.
- Vitest.
- Playwright.
- WebSocket load-testing scripts.
- GitHub Actions.
- OpenAPI documentation.

Use a modular monolith with isolated background processing.

Avoid unnecessary microservices.

Use the simplest architecture that satisfies the actual requirements reliably.

---

## 8. EXACT REQUIRED API CONTRACT

Preserve all required routes.

### Health

GET /api/health

Exact response:

{"status":"ok"}

### Signup

POST /api/auth/signup

Request:

{"email":"...","password":"...","name":"..."}

Response:

{"token":"...","user":{...}}

### Login

POST /api/auth/login

Request:

{"email":"...","password":"..."}

Response:

{"token":"...","user":{...}}

Use Bearer authentication for protected operations.

### Matches

GET /api/matches

### Ball replay

GET /api/matches/:id/balls?since=seq

Response:

{"balls":[...]}

Return committed deliveries after the supplied sequence in ascending order.

### Native WebSocket

/ws?matchId=id&since=seq

Ball message:

{"type":"ball","seq":1,...}

Every delivery must have a strictly increasing integer sequence.

Use native WebSockets, not Socket.IO.

### Predictions

POST /api/matches/:id/predictions

Request:

{"innings":1,"over":2,"bucket":"6-10"}

Valid bucket values:

- 0-5
- 6-10
- 11+

### Leaderboard

GET /api/matches/:id/leaderboard

### Chat

POST /api/matches/:id/chat

Request:

{"text":"..."}

Abusive messages must return HTTP 422.

### Ask the Match

POST /api/matches/:id/ask

Request:

{"question":"..."}

Response:

{"answer":"..."}

### Simulator

POST /api/matches/:id/simulate

Admin-only.

### Contract restrictions

Do not rename routes.

Do not introduce incompatible response wrappers.

Do not require additional fields for the mandatory request contracts.

Do not require special frontend-generated headers.

Do not require CAPTCHA or email verification before signup/login works.

Additional endpoints are allowed when genuinely necessary.

Document assumptions about unspecified response fields.

---

## 9. FINAL DESIGN SYSTEM — SUNSET LUXE

This design identity is finalized.

Do not replace it.

### Dark theme

- Main background: #211B32
- Secondary surface: #30283F
- Elevated surface: #3A314B
- Primary brand accent: #FFAD87
- Primary text: #FFF8F1
- Secondary text: #BDB3CC
- Subtle border: #4A405A
- Success: #6DD6A0
- Error and wicket: #FF6577

Use dark plum text on peach buttons.

Use semantic CSS variables.

Avoid scattered hardcoded colors.

### Visual distribution

Approximately:

- 65% midnight plum backgrounds.
- 25% muted plum surfaces.
- 10% sunset peach accents.

Use warm ivory for primary typography.

Use green and coral only for meaningful semantic states.

Do not introduce additional decorative accent colors.

### Matching light theme

Implement after core functionality is stable.

- Background: #FFF8F1
- Surface: #FFFFFF
- Secondary surface: #F4EDEB
- Primary text: #211B32
- Secondary text: #62586D
- Border: #DED4DC
- Accessible primary action: #A64C32
- Brand highlight: #FFAD87

Persist theme preference.

### Typography

- Inter for interface typography.
- Barlow Condensed for scores and sports headings.
- Tabular numerals for statistics.

Bundle fonts where practical.

Use strong athletic typography to prevent the plum palette from resembling a fashion application.

### Design principles

- Premium.
- Minimal.
- Athletic.
- Contemporary.
- Immersive.
- Energetic.
- Professional.
- Youth-friendly.
- Accessible.

Avoid excessive gradients, shadows, glass effects and decorative cards.

Create excitement through cricket interactions, typography, hierarchy and motion.

---

## 10. ORIGINAL BRANDING

Create:

- Original Krikbuzz Live wordmark.
- SVG logo.
- Favicon.
- App icon.
- Original cricket-inspired team identity graphics.
- PWA icons if implemented.

Combine a cricket ball, motion motif or stylized K where appropriate.

Do not copy Cricbuzz, ESPN, IPL or other commercial branding.

Use fictional team identities or permitted assets.

Do not depend on external image services for essential UI.

---

## 11. RESPONSIVE UI/UX

Support:

- 320px mobile.
- 360px mobile.
- 390px mobile.
- 768px tablet.
- 1024px laptop.
- 1440px desktop.

No unintended horizontal overflow.

### Desktop

Create a professional match-centre layout containing:

- Compact navigation.
- Prominent scoreboard.
- Main commentary and statistics region.
- Predictions and leaderboard region.
- Fan chat.
- AI assistant.

Do not force every feature into equally sized cards.

### Mobile

Implement:

- Compact header.
- Sticky or collapsible score summary.
- Bottom navigation.
- Full-width primary content.
- Accessible drawers and bottom sheets.
- Safe-area support.
- Touch-friendly controls.

Mobile navigation:

- Live.
- Stats.
- Predict.
- Chat.
- AI.

### Components

Create reusable components for:

- Buttons.
- Forms.
- Password fields.
- Dialogs.
- Drawers.
- Tabs.
- Dropdowns.
- Tooltips.
- Toasts.
- Skeleton loaders.
- Empty states.
- Error states.
- Connection indicators.
- Score chips.
- Commentary.
- Predictions.
- Leaderboard.
- AI messages.
- Navigation.

Implement relevant hover, focus, loading, disabled, error and success states.

Every interactive control must work.

---

## 12. COMPLETE APPLICATION SCREENS

### Landing and match discovery

Provide:

- Branding.
- Featured live demo match.
- Match status.
- Current score.
- Enter Match Centre action.
- Signup and login access.

Allow public viewing of live scores.

Do not force registration merely to view the match.

### Signup and login

Signup fields:

- Name.
- Email.
- Password.
- Confirm password.

Confirm password is frontend-only.

Include:

- Show/hide password.
- Password guidance.
- Inline validation.
- Duplicate email handling.
- Invalid credential handling.
- Loading states.
- Accessible labels.
- Keyboard support.

Do not create fake social login or recovery buttons.

### Live scoreboard

Display:

- Team identities.
- LIVE indicator.
- Simulated-match disclosure.
- Match format.
- Current innings.
- Runs.
- Wickets.
- Overs.
- Current run rate.
- Required run rate.
- Target.
- Runs remaining.
- Balls remaining.
- Striker.
- Non-striker.
- Current bowler.
- Recent deliveries.
- Latest delivery.
- Connection status.

Use strong numerical hierarchy.

Update without page reload.

Avoid layout shifts.

### Commentary

Include:

- Ball notation.
- Batter.
- Bowler.
- Runs.
- Wickets.
- Extras.
- AI commentary.
- Over summaries.
- Filters.
- Loading and empty states.

Show factual delivery data immediately.

Update AI commentary asynchronously.

Preserve scroll position when viewing older deliveries.

### Scorecard

Batting:

- Runs.
- Balls.
- Fours.
- Sixes.
- Strike rate.
- Dismissal.
- Not-out status.

Bowling:

- Overs.
- Maidens where supported.
- Runs conceded.
- Wickets.
- Economy.

Also provide:

- Extras.
- Fall of wickets.
- Innings selection.
- Partnerships where supported.

### Analytics

Generate charts exclusively from stored match data.

Prioritize:

- Run progression.
- Runs per over.
- Innings comparison.
- Current versus required run rate.
- Wicket timeline.

Use peach and muted tonal variations.

No rainbow charts.

No fabricated analytics.

### Predictions

Show:

- Upcoming over.
- Three prediction buckets.
- Eligibility.
- Lock status.
- Selected prediction.
- Confirmation.
- Result.
- Points earned.
- Prediction history.

Predictions must be free and points-based.

Do not introduce gambling or monetary rewards.

### Leaderboard

Show:

- Rank.
- Fan name.
- Points.
- Settled predictions.
- Accuracy where supported.
- Current user's rank.
- Live updates.

Do not expose email addresses.

### Fan chat

Show:

- Display name.
- Message.
- Timestamp.
- Character counter.
- Send action.
- Moderation feedback.
- Rate-limit feedback.
- Connection status.

Render user-generated text safely.

### Ask the Match

Provide:

- AI assistant identity.
- Suggested questions.
- Text input.
- Grounded answers.
- Loading states.
- Unsupported-question responses.
- Session conversation history.

Suggested questions:

- Who is the top scorer?
- What is the current run rate?
- Who has taken the most wickets?
- What happened in the previous over?
- How many runs are required to win?
- Explain the current match situation.

### User profile

Implement useful account and prediction information, theme preferences and logout.

### Admin controls

Provide protected simulator controls and operational status.

Backend authorization is mandatory.

---

## 13. ACCESSIBILITY AND ENGAGEMENT

Target WCAG 2.2 AA.

Implement:

- Semantic HTML.
- Logical headings.
- Visible keyboard focus.
- Accessible labels.
- Screen-reader-compatible forms.
- Keyboard-operable dialogs and tabs.
- Minimum 4.5:1 ordinary text contrast.
- Minimum 3:1 qualifying large text contrast.
- Appropriate non-text contrast.
- Preferably 44px touch targets.
- Reduced-motion support.
- Controlled live-region announcements.

Do not rely on color alone.

Use:

- Subtle score animations.
- Boundary highlights.
- Wicket indicators.
- Prediction result feedback.
- Leaderboard movement animations.

Avoid:

- Flashing effects.
- Excessive confetti.
- Autoplay audio.
- Distracting animations.
- Motion that delays live information.

---

## 14. SECURITY AND INPUT VALIDATION

Implement defense in depth.

### Authentication

- Argon2id password hashing.
- Unique salts.
- Signed expiring JWTs.
- Signature and expiration validation.
- Restricted signing algorithms.
- Issuer and audience validation where configured.
- Login and signup rate limiting.
- Generic invalid credential errors.
- Secure token handling.
- Server-side fan and admin roles.
- Public signup creates fans only.
- Protected admin provisioning.

Never store plaintext passwords.

Never use reversible encryption for passwords.

### Application security

- HTTPS and WSS in production.
- Parameterized database operations.
- SQL injection prevention.
- XSS prevention.
- Mass assignment prevention.
- Broken access control prevention.
- Secure CORS.
- Appropriate security headers.
- CSP.
- Request body limits.
- WebSocket origin validation.
- Connection limits.
- Distributed rate limiting.
- Environment variable validation.
- Log redaction.
- No exposed secrets.
- No sensitive JWT payloads.
- Dependency security review.

### Email

- Validate syntax.
- Trim whitespace.
- Consistent normalization.
- Maximum 254 characters.
- Unique database constraint.
- Support legitimate email providers.

Do not restrict signup to Gmail.

Do not claim email ownership is verified.

### Password

- Proposed minimum eight characters.
- Recommend twelve or more.
- Maximum 128 characters.
- Support passphrases.
- Do not silently truncate.

Preserve competition-specific requirements.

### Name

- Proposed length 2–50 characters.
- Support Unicode.
- Support legitimate Indian names.
- Reject whitespace-only names and control characters.

### Sequence

- Non-negative safe integer.
- Reject decimals, negatives, NaN, Infinity and overflow.

### Match ID

- Validate identifier.
- Require existing match.

### Prediction

- Validate innings and over.
- Exact bucket enum.
- Valid match cycle.
- Reject duplicate and locked predictions.

### Chat

- Proposed length 1–300 characters.
- Reject empty messages.
- Five messages per ten seconds.
- AI moderation before public broadcasting.

### AI question

- Proposed length 1–500 characters.
- Reject empty and oversized input.
- Apply rate limiting.
- Treat input as untrusted.

Validate request bodies, route parameters and query parameters on the backend.

Use database constraints as the final integrity safeguard.

---

## 15. DATABASE AND PERSISTENCE

Use PostgreSQL and Prisma.

Models should include:

- Users.
- Matches.
- Match cycles.
- Teams.
- Players.
- Innings.
- Balls.
- Scorecard state.
- Predictions.
- Chat messages.
- AI commentary.
- Transactional outbox events.
- Moderation records where justified.

Critical constraints:

- Unique normalized email.
- Unique match and sequence.
- Unique user prediction per cycle, innings and over.
- Valid foreign keys.
- Valid prediction bucket.
- Non-negative run and legal-ball counts.
- Transactional score updates.
- Idempotent settlement.
- Indexed replay queries.

Persist all required data across process restarts.

Use transactions and locking to prevent race conditions.

Do not reset sequence numbers when the match loops.

Use bounded queries and connection pools.

---

## 16. CRICKET ENGINE AND SIMULATOR

Implement a deterministic, independently testable cricket engine.

Support:

- Dot balls.
- Singles.
- Doubles.
- Triples.
- Fours.
- Sixes.
- Wides.
- No-balls.
- Byes.
- Leg byes.
- Valid wickets.
- Strike rotation.
- Over completion.
- Innings completion.
- Target chasing.
- Match results.
- Continuous demo cycles.

Only legal deliveries increment the legal-ball count.

Represent overs using integer legal-ball counts.

16.4 overs means 100 legal deliveries, not decimal 16.4.

Calculate run rate correctly.

Track batting and bowling statistics.

Model only cricket events whose rules are correctly implemented.

Do not generate impossible dismissals or invalid free-hit outcomes.

### Simulator

Required match ID: demo.

Generate at least one delivery every three seconds during normal operation.

Continue forever through match cycles.

Operate independently of connected users.

Persist every delivery.

Recover after restart.

Avoid duplicate simulator instances.

Use seeded randomness for reproducible tests.

Maintain increasing sequence numbers across all cycles.

---

## 17. NATIVE WEBSOCKET AND REAL-TIME RELIABILITY

This is a critical competition requirement.

Implement:

- Native WebSocket endpoint.
- Match subscriptions.
- Broadcast every committed ball.
- Support at least 50 concurrent clients.
- Deliver every ball within one second during acceptance testing.
- Increasing integer sequences.
- Ordered replay.
- Duplicate detection.
- Sequence-gap detection.
- Heartbeats.
- Dead-connection detection.
- Reconnect backoff with jitter.
- Bounded client queues.
- Backpressure handling.
- Graceful shutdown.

### Reconnect algorithm

1. Subscribe to live events and buffer incoming events.
2. Capture the committed database high-water mark.
3. Retrieve missed deliveries after the client's sequence through the high-water mark.
4. Replay them in ascending order.
5. Drain buffered events in order while deduplicating.
6. Transition safely to live streaming.

Handle events arriving during replay.

Recover from sequence gaps.

Persist the last successfully applied sequence with its corresponding client state.

PostgreSQL is the durable source of truth.

Redis pub/sub is a distribution mechanism, not durable storage.

Use a transactional outbox or equivalent reliable publication mechanism.

Recover from Redis interruptions.

Prepare for multiple WebSocket instances.

Do not claim scalability beyond tested results.

---

## 18. PREDICTIONS AND LEADERBOARD

Prediction buckets:

- 0-5.
- 6-10.
- 11+.

Rules:

- One prediction per fan per over per match cycle.
- Predictions accepted before the over starts.
- Lock at the first delivery attempt, including wides and no-balls.
- Include extras in total over runs.
- Reject late submissions.
- Settle exactly once.
- Correct bucket earns 10 points.
- Adjacent bucket earns 3 points.
- Nonadjacent bucket earns 0 points.

Adjacent-bucket interpretation is provisional because the competition wording says "3 for the next one."

Document this assumption and centralize the scoring rule so it can be changed easily.

Document incomplete-over settlement behavior.

Use transactions and unique constraints.

Prevent race conditions between prediction submission and over locking.

Broadcast committed leaderboard updates.

The server is the authority for eligibility and locking.

---

## 19. CHAT AND AI MODERATION

Implement persistent real-time fan chat.

Require authentication for posting.

Enforce five messages per ten seconds.

Use distributed rate limiting where available.

Moderate messages before public storage and broadcasting.

Detect abusive, threatening, hateful and harassing messages.

Support common Indian-language text where feasible.

Return HTTP 422 for abusive messages.

Never broadcast rejected messages.

If AI moderation is unavailable, fail safely rather than allowing unchecked messages.

Render all messages as safe text.

---

## 20. AI COMMENTARY AND GROUNDED Q&A

Use a configurable provider abstraction supporting an available LLM provider.

Possible providers include Gemini, Groq or OpenRouter.

Do not hardcode credentials.

### Ball commentary

Generate one line of AI commentary for every delivery using stored facts only.

Never invent:

- Shot direction.
- Fielding position.
- Crowd reaction.
- Player emotions.
- Dropped catches.
- Unrecorded statistics.

Store and broadcast the ball immediately.

Generate commentary asynchronously.

Persist AI commentary.

Use bounded queues, timeouts, retries and provider error handling.

Provide clearly labeled factual fallback commentary during outages.

Never falsely label templates as AI-generated.

### Ask the Match

The LLM must not be the source of numerical truth.

Implement:

- Intent classification.
- Controlled statistical tools.
- Deterministic database queries.
- Verified calculations.
- Structured match context.
- Output validation.
- Unsupported-question refusal.

Do not provide unrestricted SQL access to the model.

Reject prompt injection requesting secrets or unauthorized actions.

Use deterministic rendering for verified numerical values where practical.

### AI resource management

One delivery every three seconds produces approximately 28,800 deliveries per day.

Do not assume free AI quotas can sustain this workload.

Implement configurable batching where compatible with commentary requirements.

Document actual provider limitations.

Do not silently omit mandatory AI commentary to conserve resources.

If credentials are missing, implement the provider integration and report the exact required environment variable.

Continue all independent development.

Never claim live AI integration has been verified without a successful provider test.

### AI innings summary

Generate three grounded highlights when an innings ends if core functionality is stable.

---

## 21. ERROR HANDLING AND OFFLINE STATES

Implement:

- Loading skeletons.
- Empty states.
- Retry actions.
- API errors.
- Offline indicators.
- Reconnecting states.
- Authentication expiration.
- Invalid input.
- Rate-limit feedback.
- Prediction locked.
- AI unavailable.
- Match cycle transitions.

Retain the last known score during disconnection.

Clearly mark stale data.

Never display stale data as current live information.

Do not expose raw stack traces.

Do not display false success messages.

---

## 22. PERFORMANCE AND ENGINEERING

Implement:

- Efficient React rendering.
- Lazy loading of secondary features.
- Feed virtualization where necessary.
- Database indexes.
- Bounded connection pools.
- Independent AI processing.
- Network interruption recovery.
- Graceful shutdown.
- Health checks.
- Structured logging.
- Efficient caching.

Acceptance targets:

- 50 simultaneous WebSocket clients.
- Every tested live delivery received within one second.
- Zero missed replay deliveries.
- Zero ordering violations.
- Zero duplicate applied events.
- Correct cricket calculations.
- No duplicate prediction settlement.

Frontend targets under documented conditions:

- LCP at or below 2.5 seconds where practical.
- CLS at or below 0.1.
- INP at or below 200ms where measurable.

Measure actual results.

Never fabricate performance claims.

---

## 23. TESTING REQUIREMENTS

Create meaningful automated tests.

### Unit tests

- Legal-ball calculations.
- Run rates.
- Strike rotation.
- Extras.
- Wickets.
- Innings transitions.
- Prediction buckets.
- Prediction points.
- Input validation.
- Authorization.

### Integration tests

- Signup.
- Login.
- Duplicate emails.
- Persistence.
- Admin-only simulator.
- Ball replay.
- Prediction locking.
- Concurrent predictions.
- Idempotent settlement.
- Chat rate limiting.
- Moderation.
- Grounded AI answers.

### Security tests

- Invalid JWT.
- Expired JWT.
- Forged admin role.
- Unauthorized access.
- SQL injection payloads.
- XSS payloads.
- Unexpected fields.
- Oversized requests.
- Malformed sequences.
- Prompt injection.
- Sensitive-data leakage.

### WebSocket tests

- 50 concurrent clients.
- Delivery latency.
- Disconnect and reconnect.
- Replay during live delivery.
- Duplicate events.
- Sequence gaps.
- Restart recovery.
- Slow clients.
- Multi-instance distribution if implemented.

### UI tests

- Mobile and desktop.
- Authentication.
- Live updates.
- Predictions.
- Leaderboard.
- Chat.
- AI assistant.
- Error states.
- Keyboard navigation.
- Responsive layouts.
- No broken buttons.
- No unintended horizontal overflow.

Inspect rendered pages at:

- 320px.
- 390px.
- 768px.
- 1440px.

Capture screenshots where tooling permits.

Review and fix:

- Alignment.
- Typography.
- Spacing.
- Contrast.
- Visual hierarchy.
- Responsive behavior.
- Sunset Luxe consistency.

Do not rely exclusively on successful compilation.

Test actual application behavior.

---

## 24. OPTIONAL BONUS FEATURES

Implement only after mandatory requirements are verified.

Priority:

1. AI innings summary.
2. Two WebSocket instances with Redis distribution.
3. Offline PWA scorecard.
4. Wicket push notifications.
5. Voice Ask the Match.

PWA must provide a clearly labeled last-known offline scorecard.

Push notifications require explicit consent.

Voice requires explicit microphone permission and text fallback.

Do not introduce optional features that destabilize mandatory functionality.

---

## 25. DEPLOYMENT REQUIREMENTS

Prepare production deployment with:

- HTTPS.
- WSS.
- Persistent PostgreSQL.
- Redis.
- Always-running simulator.
- Secure environment variables.
- Automatic process recovery.
- Health monitoring.
- Independent operation without the user's laptop.

The application must remain accessible until 31 January 2027.

Check hosting feasibility early.

Do not assume sleeping free-tier services meet the requirement.

Document actual hosting limitations.

Prepare:

- Production Dockerfiles.
- Docker Compose configuration.
- Environment variable templates.
- Build commands.
- Migration commands.
- Deployment instructions.
- Production health checks.

Do not expose PostgreSQL or Redis publicly.

Do not purchase services.

Do not create external accounts without authorization.

Do not deploy publicly or push to GitHub without approval.

When external authorization is the only remaining blocker, provide exact next steps.

---

## 26. REPOSITORY ORGANIZATION

Use a structure similar to:

krikbuzz-live/
  apps/
    web/
    api/
  packages/
    shared/
    cricket-engine/
  prisma/
  tests/
    unit/
    integration/
    contract/
    security/
    e2e/
    load/
  docs/
  .github/
    workflows/
  docker-compose.yml
  .env.example
  AGENTS.md
  README.md

Use cohesive feature modules.

Keep business logic independent of UI.

Separate domain logic, database access, HTTP transport and WebSocket transport.

Avoid enormous files and unnecessary abstractions.

---

## 27. AUTONOMOUS PHASE EXECUTION

### Phase 0 — Foundation

- Inspect repository.
- Create AGENTS.md.
- Create progress and task files.
- Scaffold workspaces.
- Configure TypeScript.
- Configure frontend and backend.
- Configure Docker PostgreSQL and Redis.
- Create environment templates.
- Configure linting and testing.
- Implement exact health endpoint.
- Establish Sunset Luxe tokens.
- Create branding and responsive shell.
- Verify frontend/backend connectivity.

Test and continue automatically.

### Phase 1 — Authentication and database

- Implement Prisma models.
- Create migrations.
- Configure persistent storage.
- Implement validation.
- Implement signup/login.
- Implement JWT authentication.
- Implement admin authorization.
- Add security tests.

Test and continue automatically.

### Phase 2 — Cricket engine

- Implement scoring rules.
- Implement scorecard calculations.
- Implement persistent simulator.
- Implement demo match cycles.
- Implement match and ball APIs.
- Verify restart recovery.

Test and continue automatically.

### Phase 3 — Real-time system

- Implement native WebSocket.
- Implement broadcasting.
- Implement ordered reconnect replay.
- Implement heartbeat and gap recovery.
- Implement Redis distribution.
- Implement load tests.

Test and continue automatically.

### Phase 4 — Predictions

- Implement eligibility.
- Implement transactional locking.
- Implement unique predictions.
- Implement scoring and settlement.
- Implement live leaderboard.
- Test concurrent requests.

Test and continue automatically.

### Phase 5 — Chat and AI

- Implement persistent chat.
- Implement distributed rate limiting.
- Implement moderation.
- Implement provider abstraction.
- Implement asynchronous AI commentary.
- Implement grounded Ask the Match.
- Implement provider outage handling.

Test and continue automatically.

### Phase 6 — Complete UI/UX

- Complete all mandatory screens.
- Integrate actual backend data.
- Complete responsive layouts.
- Implement loading and error states.
- Implement accessible controls.
- Implement meaningful animations.
- Verify Sunset Luxe consistency.
- Remove development-only placeholders.

Test and continue automatically.

### Phase 7 — Final quality assurance

- Run full build.
- Run lint.
- Run typecheck.
- Run unit tests.
- Run integration tests.
- Run security tests.
- Run WebSocket load tests.
- Run end-to-end tests.
- Inspect actual rendered pages.
- Fix failures.
- Retest.

Continue automatically.

### Phase 8 — Deployment readiness

- Prepare production configuration.
- Verify deployment feasibility.
- Document credentials required.
- Verify local production build.
- Prepare deployment commands.
- Prepare competition walkthrough.

If authorization is required, request it after completing all independent work.

### Phase 9 — Bonus features

Attempt only if mandatory functionality is stable and sufficient resources remain.

---

## 28. STRICT DEFINITION OF DONE

Do not declare the application complete unless the relevant requirements have been verified.

Required:

- Application starts successfully.
- Frontend communicates with actual backend.
- Database migrations succeed.
- Signup works.
- Login works.
- Fan and admin authorization works.
- Demo match runs independently.
- Scoreboard updates live.
- Ball replay works.
- Reconnect preserves order.
- Fifty-client acceptance test passes.
- Predictions lock correctly.
- Duplicate predictions are rejected.
- Points settle correctly.
- Leaderboard updates.
- Chat persists.
- Chat rate limiting works.
- Abusive chat is blocked.
- AI commentary is genuinely generated when provider credentials are available.
- Ask the Match returns grounded answers.
- Data survives restart.
- Responsive UI works.
- All required API contracts are preserved.
- No fake buttons.
- No fabricated live statistics.
- No exposed secrets.
- Build succeeds.
- Lint succeeds.
- Typecheck succeeds.
- Relevant tests pass.
- Deployment configuration is ready.
- Remaining external blockers are clearly identified.

If any requirement fails, report it accurately and continue fixing it when possible.

Do not confuse partially implemented, locally verified and production verified.

---

## 29. COMPETITION WALKTHROUGH PREPARATION

Create concise explanations for:

1. How does a reconnecting fan receive every missed ball?

Explain sequence numbers, database replay, high-water mark, buffering, deduplication and live transition.

2. How do you prevent AI from inventing statistics?

Explain deterministic queries, verified calculations, structured context, controlled tools and output validation.

3. What breaks first at 100,000 concurrent fans?

Explain network bandwidth, connection resources, load balancing, Redis distribution, backpressure, caching, database capacity and AI quotas.

Do not claim 100,000-client capacity has been tested unless it actually has.

Include architecture diagrams and actual test evidence.

---

## 30. EXECUTION PERMISSIONS AND SAFETY

You may autonomously:

- Read project files.
- Create project files.
- Modify project files.
- Install necessary project dependencies.
- Start project-specific Docker services.
- Run database migrations on the project development database.
- Run local servers.
- Run tests.
- Fix errors.
- Refactor when justified.
- Create documentation.
- Prepare deployment configuration.

Respect the environment's actual permission and sandbox rules.

You must not:

- Modify unrelated projects.
- Delete unrelated Docker resources.
- Delete user data.
- Commit secrets.
- Disable security protections to make tests pass.
- Fabricate test results.
- Purchase services.
- Expose credentials.
- Push externally without approval.
- Deploy publicly without approval.
- Bypass usage limits.
- Run destructive commands without explicit authorization.

---

## 31. FINAL COMPLETION REPORT

At the end, provide a concise but complete report containing:

- Overall implementation status.
- Mandatory feature checklist.
- Bonus feature checklist.
- Architecture summary.
- Actual build results.
- Actual lint results.
- Actual typecheck results.
- Unit test results.
- Integration test results.
- Security test results.
- End-to-end test results.
- WebSocket client count.
- Measured delivery latency.
- Replay correctness.
- AI provider verification.
- Database persistence verification.
- Local frontend URL.
- Local API URL.
- Admin provisioning instructions.
- Docker service status.
- Deployment readiness.
- Required environment variables.
- External blockers.
- Known limitations.
- Exact remaining actions.

Distinguish clearly between:

- Implemented.
- Tested and verified.
- Blocked.
- Not implemented.
- Ready for deployment.
- Actually deployed.

Never exaggerate completion.

---

## 32. START NOW

Inspect the existing workspace immediately.

Create the persistent instruction and progress files.

Begin Phase 0.

Implement the actual project.

Continue autonomously through every subsequent phase.

Do not stop after the scaffold.

Do not stop after writing documentation.

Do not wait for another prompt between ordinary phases.

Fix failures as they arise.

Prioritize mandatory competition functionality.

Keep the Sunset Luxe design identity consistent.

Use the available time and tokens efficiently.

Continue until the application is complete, tested and deployment-ready, or until a genuine environment or authorization blocker prevents further progress.

Start execution now.