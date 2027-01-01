# Learnix — System Architecture

Status: foundation implemented in this repo (schema, ledger, booking transaction,
API guards, UI). Live money movement stays **off** until the gates in §11 are done.
Product rules come from `Blueprint.md`; this document is the engineering contract.

## 1. Decision summary

| Question | Decision | Why |
|---|---|---|
| Database | **PostgreSQL 16+** (Neon or Supabase, Singapore region) | Money + slots need ACID transactions, unique constraints, row locks and check constraints. MongoDB can do multi-doc transactions, but relational constraints are the safety net when app code has a bug. |
| App shape | **Modular monolith** (Next.js) + separate worker process | One deployable is right for a solo founder. Extract workers (payouts, reminders, reconciliation) first, microservices only when a measured bottleneck forces it. |
| Money model | **Double-entry ledger**, integer poisha, append-only | Every taka is traceable. Balances are derived/materialized, never edited by hand. Corrections are reversal entries. |
| Cache / limits | Redis (Upstash) when traffic needs it; in-process limiter only for dev | Teacher search and OTP limits are the first hot paths. Booking and wallet are **never** served from cache. |
| Queue | Postgres-backed queue (pg-boss) first, BullMQ/Redis later | One less system to operate at beta scale; the outbox table is already in the schema. |
| Files | Cloudflare R2 (private buckets, signed expiring URLs) | NID images, session photos, recordings. Lifecycle rules auto-delete session photos. |
| Video | Hosted SDK (Daily / 100ms), server-issued short-lived room tokens | Building WebRTC infra is not the product. Student camera off is enforced by token permissions, not just UI. |
| Auth | Phone + OTP, server sessions (httpOnly cookie, hashed token in DB) | Matches the blueprint and Bangladesh users. No passwords to leak or forget. |
| Payments | bKash Tokenized Checkout (collect) + Instant Payout (disburse), sandbox first | Server-to-server verification only. A browser redirect/callback is never proof of payment. |
| Hosting | Vercel (web/API, sin region) + small persistent worker (Fly/Railway/VPS, Singapore) | Serverless is fine for request/response; webhooks, payout release and reminders need a process that is always on. |

**Why not MongoDB (the blueprint's original stack)?** The two hardest invariants —
"one student per slot" and "wallet never goes negative / money never appears twice" —
are one unique index and one `CHECK` constraint in Postgres. In Mongo they are
application code that must be perfect forever. Teacher search, bookings, reviews and
the ledger are also naturally relational. Keep Mongo out; do not run two databases.

**Why not microservices / Kubernetes / Kafka?** At beta scale they add failure modes,
not capacity. The scaling path in §7 reaches ~100k DAU on this shape.

## 2. System map

```mermaid
flowchart LR
  Student[Student phone] --> CDN[Cloudflare CDN + WAF]
  Teacher[Teacher] --> CDN
  CDN --> Web[Next.js web + API<br/>stateless, horizontal]
  Web --> PG[(PostgreSQL<br/>primary + pooler)]
  Web --> Redis[(Redis<br/>cache, rate limit, presence)]
  Web --> R2[(R2 private storage)]
  Web --> Video[Video SDK]
  Web --> BK[bKash PGW]
  Worker[Worker: payouts, reminders,<br/>reconciliation, score jobs] --> PG
  Worker --> BK
  Worker --> SMS[SMS gateway]
  BK -. webhook .-> Web
  PG -. read replica .-> Replica[(Replica: search, analytics)]
```

Rules that keep this map honest:

- The API is stateless. Any instance can serve any request; sessions live in Postgres.
- Postgres is the only source of truth for money, slots and booking state.
- Redis may be stale; Postgres may not. Anything that charges or books re-reads Postgres.
- Every external side effect (SMS, payout, email) goes through the **outbox** table
  written in the same transaction as the state change, then delivered by the worker
  with retries. No "booking saved but SMS lost" and no "SMS sent but booking rolled back".

## 3. Core flows

### 3.1 Book + pay from wallet (one transaction)

```mermaid
sequenceDiagram
  participant S as Student
  participant API as API
  participant DB as Postgres
  S->>API: POST /api/bookings (Idempotency-Key, slotId, topic)
  API->>DB: BEGIN
  API->>DB: lock slot row (FOR UPDATE), check unbooked + future
  API->>DB: lock student wallet account, check balance >= server quote
  API->>DB: insert booking (price snapshot), claim slot
  API->>DB: post journal: debit student wallet / credit booking hold
  API->>DB: outbox: notify teacher, reminder jobs
  API->>DB: COMMIT
  API-->>S: booking confirmed
```

- Price is computed **server-side** from `lib/domain/pricing.ts`. A client-sent
  price is ignored; the request schema does not even accept one.
- First-session discount is checked inside the transaction against prior bookings
  for that student+teacher pair, so two parallel requests cannot both claim it.
- Same `Idempotency-Key` + same body replays the stored response. Same key +
  different body is a 409. Retries and double-taps cannot double-charge.
- Unique constraints are the last line: `availability_slots(teacher_id, starts_at)`,
  `bookings(slot_id)`, `idempotency_keys(key)`, `payment_intents(gateway_txn_id)`.

### 3.2 Wallet recharge (bKash collect)

1. `POST /api/wallet/recharge` creates a `payment_intents` row (`pending`) and a
   bKash checkout session. Amount is validated server-side (min/max, integer poisha).
2. Student pays on bKash's page. The browser returns to us — **we trust nothing yet**.
3. Webhook **and** return handler both call bKash *query payment* server-to-server.
   Only if status = completed, amount matches the intent, currency = BDT and the
   merchant invoice matches do we credit: journal `gateway_clearing -> student_wallet`,
   intent -> `completed`, in one transaction keyed by the gateway transaction id.
4. Duplicate webhooks hit the unique gateway id and become no-ops.
5. A reconciliation job compares yesterday's intents vs bKash settlement and alerts
   on any mismatch. Money discrepancies are found by us, not by students.

### 3.3 Session completion, release, payout

- Join events come from the video provider webhook (signed), not from the browser.
  `teacher_joined_at` / `student_joined_at` are set with conditional updates.
- Completion posts `booking_hold -> teacher_payable + platform_revenue`
  (discount cost: `promo_expense -> teacher_payable`, so the teacher is never
  shorted by a student discount).
- Real bKash payout runs from the worker after the dispute buffer (24–48h,
  blueprint §6.5), with its own idempotency key per payout. A payout is only marked
  paid after the gateway confirms; unknown outcomes are reconciled, never retried blind.
- Refunds are reversal journals back to the student wallet. Ledger rows are never
  updated or deleted.

### 3.4 OTP login

Request: rate-limited per phone + IP + device, OTP stored only as an HMAC hash with
5-minute expiry and max 5 attempts. Verify: constant-time compare, single use,
then a server session (random token, only its hash in DB, httpOnly + Secure +
SameSite=Lax cookie, 30-day sliding expiry, revocable). Admin accounts additionally
require MFA and are never created through public signup.

## 4. Data model

Full DDL: `db/migrations/0001_init.sql`. Highlights:

- `users`, `student_profiles`, `teacher_profiles`, `teacher_subjects`
- `subjects`, `topics` (seeded HSC Physics/Chemistry/Math catalog)
- `availability_slots` — unique `(teacher_id, starts_at)`
- `bookings` — price/commission/payout snapshot in poisha, state machine in `status`
- `ledger_accounts`, `journal_entries`, `ledger_lines` — double-entry, deferred
  trigger enforces every journal balances before commit
- `payment_intents`, `payouts` — gateway state, unique gateway ids
- `reviews`, `score_events` (every score change carries a reason), `reports`
- `otp_challenges`, `auth_sessions`, `idempotency_keys`, `outbox_events`, `audit_log`

Money is **integer poisha** (1 taka = 100 poisha) everywhere in the database and
server code. Floats never touch money. The UI formats poisha to taka.

## 5. Security

| Layer | Control |
|---|---|
| Transport | HTTPS only, HSTS, Cloudflare WAF + bot rules in front |
| Headers | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (camera/mic only for the room route), frame-ancestors none |
| AuthN | Phone OTP (hashed, expiring, attempt-capped), hashed session tokens, admin MFA |
| AuthZ | Role + ownership check on **every** API route (a student can only read their own bookings/wallet; a teacher only their sessions). IDs are UUIDs, and guessing one still fails the ownership check |
| Input | Zod schema per route, body size cap, unknown fields stripped, amounts/prices never accepted from the client |
| Abuse | Rate limits: OTP (phone/IP), login, booking, recharge, search. First-session discount and referral rules checked in-transaction |
| Money | Double-entry ledger, idempotency keys, server-side gateway verification, reconciliation job, manual adjustments need admin + reason + audit row |
| PII | NID images + payout phone: private bucket / encrypted column, signed expiring URLs, admin-only, access logged. Phone numbers never shown to the other party |
| Minors | Student camera off by video-token permission, recording consent at booking, report button always visible, photos auto-deleted, no contact-detail exchange |
| Secrets | Environment/secret manager only, never in git; `.env.example` documents names. Rotate bKash/SMS keys on any suspicion |
| Audit | Append-only `audit_log` for admin actions, score changes, refunds, payout releases |
| Supply chain | Lockfile committed, `npm audit` in CI, Dependabot, no unreviewed install scripts in prod build |

## 6. Transaction safety checklist (the short version)

1. One DB transaction per money movement; journal + balances + state change commit together.
2. Row locks (`FOR UPDATE`) on slot and wallet, always in the same order → no deadlocks by design, retry on serialization failure.
3. Unique constraints + idempotency keys make retries safe at every boundary (browser, webhook, worker, gateway).
4. Gateway truth comes from server-to-server query, never from redirects or unsigned callbacks.
5. Unknown payout outcome = reconcile first, never blind-retry (that is how double payouts happen).
6. Ledger is append-only; fix mistakes with reversals so the trail survives.
7. Daily reconciliation: intents vs gateway settlement, ledger sum per account vs materialized balance, hold account vs open bookings.

## 7. Scaling path (traffic growth)

Design target: read-heavy search, write-light money. Booking writes are tiny;
the hot paths are teacher search, slot lists and presence ("available now").

| Stage | Traffic | What changes |
|---|---|---|
| Beta | < 1k DAU | Single Postgres (Neon/Supabase free→small), Vercel, R2, pg-boss worker on one small instance. No Redis yet. |
| Growth | 1k–10k DAU | PgBouncer/Neon pooled connections (serverless opens many), Redis cache for teacher search + catalog (30–60s TTL, stale-while-revalidate), CDN for landing/assets, worker scaled to 2–3 replicas (queue claims are `SKIP LOCKED`). |
| Scale | 10k–100k DAU | Read replica for search/analytics/admin reports; presence in Redis; partition `ledger_lines`, `bookings`, `audit_log` by month; move search to Meilisearch/OpenSearch only if filters outgrow indexed Postgres; video and SMS are provider-scaled. |
| Beyond | > 100k DAU | Extract the hottest bounded context (usually notifications/presence, then search) behind the same API. Shard Postgres by user id only when a single primary's write throughput is the measured limit — that is far beyond this product's near-term needs. |

Capacity notes:

- A booking transaction touches ~6 rows and holds locks for milliseconds.
  Even 100 bookings/minute is trivial for one Postgres primary; the exam-season
  spike is search traffic, which is cached and replica-served.
- Connection math matters more than CPU: serverless instances × pool size must stay
  under the DB limit → always use the provider's transaction pooler in production.
- Backpressure: payout/SMS/reminder work queues up instead of failing requests.
  If bKash or the video provider is down, bookings still record and the worker
  retries with backoff + circuit breaker; the UI shows honest pending states.
- Load test before exam season with k6: search p95, booking under contention
  (50 students, 1 slot → exactly 1 success, 49 clean 409s), OTP abuse limits.

## 8. Observability & operations

- Structured logs with request id; never log OTPs, tokens, NID or full phone numbers.
- Sentry for errors (web + worker), uptime checks on `/api/health`, alerts on
  reconciliation mismatch, payout failure, webhook backlog, DB connections > 80%.
- Daily automated backups + point-in-time recovery (provider), restore drill quarterly.
- Migrations are forward-only SQL files in `db/migrations/`, applied in CI/CD
  before deploy; expand-then-contract for breaking changes.
- Environments: staging (bKash sandbox, test SMS) and production, separate DBs and keys.

## 9. What is implemented in this repo now

- Postgres schema + seed (`db/migrations/0001_init.sql`) with constraints, indexes,
  balanced-journal trigger and system ledger accounts.
- Server core (`lib/server/`): env validation, DB pool + transaction helper with
  serialization retry, double-entry journal builders, booking transaction,
  OTP hashing, rate limiter, auth/session guard, bKash adapter (sandbox-ready,
  refuses to fake success when unconfigured), Zod request schemas.
- API routes: `GET /api/health`, `GET /api/teachers`, `POST /api/bookings`,
  `GET /api/wallet`, `POST /api/wallet/recharge`, `POST /api/webhooks/bkash`,
  `POST /api/auth/otp/request`, `POST /api/auth/otp/verify`.
  Money routes return `503 SERVICE_NOT_CONFIGURED` until `DATABASE_URL` (and bKash
  keys for recharge) are set — they never pretend a booking or payment happened.
- UI redesigned to the blue-glass reference across landing, student, teacher,
  admin and auth screens. The clickable demo store remains for the student flow
  until the API is wired to a live database; demo balances are labelled as beta credit.
- Tests (`npm test`): ledger balancing, pricing, session rules, rate limiting and a
  real Postgres (PGlite) integration test that applies the migration and proves
  double-booking and double-charge are rejected.

## 10. Run it

```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL etc. when ready
npm run dev                  # UI + demo flow works with no env at all
npm test && npm run lint && npm run build
```

Apply the schema to a real Postgres (Neon/Supabase SQL editor or psql):

```bash
psql "$DATABASE_URL" -f db/migrations/0001_init.sql
```

## 11. Gates before real money / real students

These are business/legal/provider steps no code can skip (blueprint §6.5, §12):

1. Trade license, business bank account, NID, TIN → bKash merchant onboarding.
2. Confirm bKash Checkout + Instant Payout fees and the collect-and-disburse model
   against Bangladesh Bank rules with a local advisor.
3. SMS gateway account for OTP + booking alerts; video provider account with recording.
4. Decide dispute buffer (24h vs 48h) and first-session guarantee abuse limits.
5. Staging end-to-end test on real phones: OTP → recharge (sandbox) → book → join →
   complete → payout (sandbox) → refund path.
