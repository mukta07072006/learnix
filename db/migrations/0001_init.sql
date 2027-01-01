-- Learnix initial schema (PostgreSQL 16+)
-- Money is integer poisha (1 taka = 100 poisha). Ledger is append-only.
-- Apply: psql "$DATABASE_URL" -f db/migrations/0001_init.sql

BEGIN;

-- gen_random_uuid() is core PostgreSQL 13+, no extension needed.

-- ---------------------------------------------------------------- users
CREATE TABLE users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role        text NOT NULL CHECK (role IN ('student','teacher','admin')),
  name        text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  phone       text NOT NULL UNIQUE CHECK (phone ~ '^\+8801[3-9][0-9]{8}$'),
  email       text UNIQUE,
  city        text NOT NULL DEFAULT 'Chattogram',
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE student_profiles (
  user_id                 uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  onboarding_credits_used integer NOT NULL DEFAULT 0 CHECK (onboarding_credits_used >= 0)
);

CREATE TABLE teacher_profiles (
  user_id              uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  expertise            text NOT NULL DEFAULT '',
  bio                  text NOT NULL DEFAULT '',
  nid_verified         boolean NOT NULL DEFAULT false,
  -- Private object-storage key, never a public URL. Admin-only, signed access.
  nid_image_key        text,
  status               text NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending','provisional','active','inactive','rejected')),
  -- Encrypted at the app layer (envelope/KMS) before storage.
  payout_phone_enc     text,
  provisional_sessions integer NOT NULL DEFAULT 0 CHECK (provisional_sessions >= 0),
  reliability_score    integer NOT NULL DEFAULT 100,
  rating_average       numeric(3,2) NOT NULL DEFAULT 0 CHECK (rating_average BETWEEN 0 AND 5),
  rating_count         integer NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
  sessions_taught      integer NOT NULL DEFAULT 0 CHECK (sessions_taught >= 0),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX teacher_profiles_search_idx
  ON teacher_profiles (status, rating_average DESC) WHERE status IN ('provisional','active');

-- ---------------------------------------------------------------- catalog
CREATE TABLE subjects (
  id    text PRIMARY KEY,
  name  text NOT NULL,
  level text NOT NULL DEFAULT 'HSC'
);

CREATE TABLE topics (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id text NOT NULL REFERENCES subjects(id),
  name       text NOT NULL,
  UNIQUE (subject_id, name)
);

CREATE TABLE teacher_subjects (
  teacher_id uuid NOT NULL REFERENCES teacher_profiles(user_id) ON DELETE CASCADE,
  subject_id text NOT NULL REFERENCES subjects(id),
  PRIMARY KEY (teacher_id, subject_id)
);
CREATE INDEX teacher_subjects_subject_idx ON teacher_subjects (subject_id, teacher_id);

-- ---------------------------------------------------------------- scheduling
CREATE TABLE availability_slots (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id       uuid NOT NULL REFERENCES teacher_profiles(user_id) ON DELETE CASCADE,
  starts_at        timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30 CHECK (duration_minutes BETWEEN 10 AND 120),
  -- Set by the booking transaction. NULL = open.
  booking_id       uuid,
  created_at       timestamptz NOT NULL DEFAULT now(),
  -- The double-booking guard: one slot per teacher per start time, enforced by the DB.
  UNIQUE (teacher_id, starts_at)
);
CREATE INDEX availability_open_idx
  ON availability_slots (starts_at) WHERE booking_id IS NULL;
CREATE INDEX availability_teacher_time_idx
  ON availability_slots (teacher_id, starts_at);

CREATE TABLE bookings (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id            uuid NOT NULL REFERENCES users(id),
  teacher_id            uuid NOT NULL REFERENCES users(id),
  subject_id            text NOT NULL REFERENCES subjects(id),
  topic                 text NOT NULL CHECK (char_length(topic) BETWEEN 1 AND 160),
  slot_id               uuid NOT NULL UNIQUE REFERENCES availability_slots(id),
  scheduled_at          timestamptz NOT NULL,
  duration_minutes      integer NOT NULL DEFAULT 30,
  -- Price snapshot at booking time (poisha). Never re-read from settings.
  list_price_poisha     bigint NOT NULL CHECK (list_price_poisha > 0),
  discount_poisha       bigint NOT NULL DEFAULT 0 CHECK (discount_poisha >= 0),
  paid_poisha           bigint NOT NULL CHECK (paid_poisha >= 0),
  commission_poisha     bigint NOT NULL CHECK (commission_poisha >= 0),
  teacher_payout_poisha bigint NOT NULL CHECK (teacher_payout_poisha >= 0),
  status                text NOT NULL DEFAULT 'booked' CHECK (status IN (
                          'booked','teacher_joined','student_joined','in_progress',
                          'completed','no_show_student','no_show_teacher',
                          'cancelled','disputed','refunded')),
  video_room_id         text,
  recording_consent     boolean NOT NULL DEFAULT false,
  teacher_joined_at     timestamptz,
  student_joined_at     timestamptz,
  ended_at              timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  CHECK (paid_poisha = list_price_poisha - discount_poisha),
  CHECK (student_id <> teacher_id)
);
CREATE INDEX bookings_student_idx ON bookings (student_id, scheduled_at DESC);
CREATE INDEX bookings_teacher_idx ON bookings (teacher_id, scheduled_at DESC);
CREATE INDEX bookings_status_time_idx ON bookings (status, scheduled_at);

ALTER TABLE availability_slots
  ADD CONSTRAINT availability_booking_fk
  FOREIGN KEY (booking_id) REFERENCES bookings(id);

-- First-session discount abuse guard is checked in the booking transaction;
-- this index makes that check fast.
CREATE INDEX bookings_pair_idx ON bookings (student_id, teacher_id, created_at);

-- ---------------------------------------------------------------- ledger
-- Double-entry. Accounts hold a materialized balance (poisha) that must always
-- equal the sum of their lines; reconciliation verifies this daily.
CREATE TABLE ledger_accounts (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- e.g. student_wallet, teacher_payable, booking_hold, platform_revenue,
  --      gateway_clearing, promo_expense
  kind           text NOT NULL,
  owner_user_id  uuid REFERENCES users(id),
  currency       text NOT NULL DEFAULT 'BDT' CHECK (currency = 'BDT'),
  balance_poisha bigint NOT NULL DEFAULT 0,
  version        bigint NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, owner_user_id)
);
-- System accounts have no owner; one per kind.
CREATE UNIQUE INDEX ledger_system_account_idx
  ON ledger_accounts (kind) WHERE owner_user_id IS NULL;
-- Student wallets and teacher payables can never go negative.
ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_no_negative_user_balance
  CHECK (owner_user_id IS NULL OR balance_poisha >= 0);

CREATE TABLE journal_entries (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- recharge | booking_hold | booking_release | refund | payout | adjustment
  kind            text NOT NULL,
  booking_id      uuid REFERENCES bookings(id),
  idempotency_key text NOT NULL UNIQUE,
  memo            text NOT NULL DEFAULT '',
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ledger_lines (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_id    uuid NOT NULL REFERENCES journal_entries(id),
  account_id    uuid NOT NULL REFERENCES ledger_accounts(id),
  direction     text NOT NULL CHECK (direction IN ('debit','credit')),
  amount_poisha bigint NOT NULL CHECK (amount_poisha > 0),
  balance_after bigint NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ledger_lines_account_idx ON ledger_lines (account_id, created_at DESC);
CREATE INDEX ledger_lines_journal_idx ON ledger_lines (journal_id);

-- Every journal must balance (total debits = total credits) before commit.
CREATE OR REPLACE FUNCTION assert_journal_balanced() RETURNS trigger AS $$
DECLARE
  d bigint;
  c bigint;
BEGIN
  SELECT COALESCE(SUM(amount_poisha) FILTER (WHERE direction='debit'),0),
         COALESCE(SUM(amount_poisha) FILTER (WHERE direction='credit'),0)
    INTO d, c
    FROM ledger_lines WHERE journal_id = NEW.journal_id;
  IF d <> c OR d = 0 THEN
    RAISE EXCEPTION 'journal % is not balanced: debits % credits %', NEW.journal_id, d, c;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER ledger_lines_balanced
  AFTER INSERT ON ledger_lines
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION assert_journal_balanced();

-- Ledger is append-only: corrections are reversal journals, never edits.
CREATE OR REPLACE FUNCTION forbid_ledger_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'ledger is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER journal_entries_no_mutation
  BEFORE UPDATE OR DELETE ON journal_entries
  FOR EACH ROW EXECUTE FUNCTION forbid_ledger_mutation();
CREATE TRIGGER ledger_lines_no_mutation
  BEFORE UPDATE OR DELETE ON ledger_lines
  FOR EACH ROW EXECUTE FUNCTION forbid_ledger_mutation();

-- ---------------------------------------------------------------- payments
CREATE TABLE payment_intents (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES users(id),
  purpose           text NOT NULL CHECK (purpose IN ('wallet_recharge')),
  amount_poisha     bigint NOT NULL CHECK (amount_poisha > 0),
  gateway           text NOT NULL DEFAULT 'bkash',
  gateway_txn_id    text UNIQUE,
  gateway_payment_id text UNIQUE,
  merchant_invoice  text NOT NULL UNIQUE,
  status            text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','completed','failed','expired')),
  idempotency_key   text NOT NULL UNIQUE,
  raw_callback      jsonb,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payment_intents_user_idx ON payment_intents (user_id, created_at DESC);
CREATE INDEX payment_intents_pending_idx ON payment_intents (created_at) WHERE status = 'pending';

CREATE TABLE payouts (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id        uuid NOT NULL REFERENCES users(id),
  booking_id        uuid REFERENCES bookings(id),
  amount_poisha     bigint NOT NULL CHECK (amount_poisha > 0),
  gateway           text NOT NULL DEFAULT 'bkash',
  gateway_txn_id    text UNIQUE,
  status            text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','processing','paid','failed','unknown')),
  releasable_at     timestamptz NOT NULL,
  idempotency_key   text NOT NULL UNIQUE,
  attempts          integer NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payouts_due_idx ON payouts (releasable_at) WHERE status = 'pending';

-- ---------------------------------------------------------------- quality & safety
CREATE TABLE reviews (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL UNIQUE REFERENCES bookings(id),
  student_id uuid NOT NULL REFERENCES users(id),
  teacher_id uuid NOT NULL REFERENCES users(id),
  rating     integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  tags       text[] NOT NULL DEFAULT '{}',
  comment    text CHECK (comment IS NULL OR char_length(comment) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reviews_teacher_idx ON reviews (teacher_id, created_at DESC);

CREATE TABLE score_events (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES users(id),
  delta      integer NOT NULL,
  reason     text NOT NULL CHECK (char_length(reason) > 0),
  booking_id uuid REFERENCES bookings(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  uuid REFERENCES bookings(id),
  reporter_id uuid NOT NULL REFERENCES users(id),
  category    text NOT NULL,
  details     text NOT NULL DEFAULT '',
  status      text NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewing','resolved')),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_open_idx ON reports (created_at) WHERE status = 'open';

-- ---------------------------------------------------------------- auth & platform
CREATE TABLE otp_challenges (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone       text NOT NULL,
  code_hash   text NOT NULL,
  attempts    integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  expires_at  timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX otp_phone_idx ON otp_challenges (phone, created_at DESC);

CREATE TABLE auth_sessions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash   text NOT NULL UNIQUE,
  expires_at   timestamptz NOT NULL,
  revoked_at   timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_sessions_user_idx ON auth_sessions (user_id) WHERE revoked_at IS NULL;

CREATE TABLE idempotency_keys (
  key           text PRIMARY KEY,
  user_id       uuid REFERENCES users(id),
  route         text NOT NULL,
  request_hash  text NOT NULL,
  response_code integer,
  response_body jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Transactional outbox: side effects written with the state change, delivered by worker.
CREATE TABLE outbox_events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic        text NOT NULL,
  payload      jsonb NOT NULL,
  status       text NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','processing','done','failed')),
  attempts     integer NOT NULL DEFAULT 0,
  available_at timestamptz NOT NULL DEFAULT now(),
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX outbox_pending_idx ON outbox_events (available_at) WHERE status = 'pending';

CREATE TABLE audit_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id   uuid REFERENCES users(id),
  action     text NOT NULL,
  entity     text NOT NULL,
  entity_id  text,
  details    jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_entity_idx ON audit_log (entity, entity_id, created_at DESC);

-- ---------------------------------------------------------------- seed
INSERT INTO subjects (id, name) VALUES
  ('hsc-physics','HSC Physics'),
  ('hsc-chemistry','HSC Chemistry'),
  ('hsc-math','HSC Math')
ON CONFLICT (id) DO NOTHING;

INSERT INTO topics (subject_id, name) VALUES
  ('hsc-physics','Vectors'),('hsc-physics','Newton''s laws'),
  ('hsc-physics','Work, energy, power'),('hsc-physics','Gravitation'),
  ('hsc-physics','Simple harmonic motion'),('hsc-physics','Waves'),
  ('hsc-physics','Ideal gas'),('hsc-physics','Current electricity'),
  ('hsc-physics','Magnetic effect of current'),('hsc-physics','Modern physics'),
  ('hsc-chemistry','Mole concept'),('hsc-chemistry','Periodic properties'),
  ('hsc-chemistry','Chemical bonding'),('hsc-chemistry','Equilibrium'),
  ('hsc-chemistry','Acid-base titration'),('hsc-chemistry','Electrochemistry'),
  ('hsc-chemistry','Organic nomenclature'),('hsc-chemistry','Hydrocarbons'),
  ('hsc-chemistry','Polymers'),
  ('hsc-math','Vectors'),('hsc-math','Differentiation'),('hsc-math','Integration'),
  ('hsc-math','Conic sections'),('hsc-math','Inverse trigonometry'),
  ('hsc-math','Complex numbers'),('hsc-math','Permutation and combination'),
  ('hsc-math','Probability'),('hsc-math','Statics')
ON CONFLICT (subject_id, name) DO NOTHING;

INSERT INTO ledger_accounts (kind, owner_user_id) VALUES
  ('booking_hold', NULL),
  ('platform_revenue', NULL),
  ('gateway_clearing', NULL),
  ('promo_expense', NULL)
ON CONFLICT DO NOTHING;

COMMIT;
