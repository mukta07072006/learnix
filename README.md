# Learnix

On-demand tutoring for Bangladesh: a student stuck on one topic books a
verified teacher for a short paid live session, help within minutes.
Product blueprint: [`Blueprint.md`](Blueprint.md).
Engineering architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Stack

- Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **PostgreSQL** (Neon/Supabase, Singapore) — ACID transactions, unique
  constraints and row locks protect slots and money
- Double-entry ledger in integer poisha, append-only
- Phone + OTP auth, server sessions
- bKash Tokenized Checkout + Instant Payout (sandbox first)
- Redis cache/rate-limit and a queue worker when traffic needs them
  (scaling path in `docs/ARCHITECTURE.md` §7)

## Run

```bash
npm install
npm run dev        # UI + clickable demo flow, no env needed
npm test           # ledger/pricing unit tests + real Postgres integration test
npm run lint
npm run build
```

Money APIs return `503 SERVICE_NOT_CONFIGURED` until configured — they never
fake a booking or payment. To connect a database:

```bash
cp .env.example .env.local   # set DATABASE_URL, AUTH_SECRET, bKash/SMS keys
psql "$DATABASE_URL" -f db/migrations/0001_init.sql
```

## API

| Route | Purpose |
|---|---|
| `GET /api/health` | DB/payment configuration status |
| `GET /api/teachers?subject=` | Teacher search (edge-cached 30s) |
| `POST /api/auth/otp/request` · `/verify` | Phone OTP login |
| `POST /api/bookings` | Book + wallet hold, one transaction, idempotent |
| `GET /api/wallet` | Balance with transaction history |
| `POST /api/wallet/recharge` | Start bKash recharge |
| `POST /api/webhooks/bkash` | Verified, idempotent recharge credit |

## Before real money

Trade license + bKash merchant onboarding, Bangladesh Bank collect-and-disburse
check, SMS + video provider accounts, staging end-to-end test.
See `docs/ARCHITECTURE.md` §11.

Author: Moshud Muktadir · Portfolio: moshudmuktadir.pro.bd · GitHub: @mukta07072006
