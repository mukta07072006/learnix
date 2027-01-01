import { createHash } from "node:crypto";
import { quoteSessionPoisha } from "@/lib/domain/pricing";
import type { Queryable } from "./db";
import { ApiError, conflict } from "./errors";
import { bookingHoldLines, getOrCreateAccount, postJournal } from "./ledger";
import type { BookingRequest } from "./validation";

export interface BookingResult {
  bookingId: string;
  teacherId: string;
  scheduledAt: string;
  paidPoisha: number;
  discountPoisha: number;
  status: "booked";
  replayed: boolean;
}

export function requestHash(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

/**
 * Create a booking + wallet hold in ONE transaction.
 * Caller wraps this with runInTransaction/withTransaction.
 *
 * Lock order is always: slot row, then ledger accounts (sorted in postJournal).
 * Unique constraints (slot claim, idempotency key, journal key) are the final
 * guard if two requests race past the checks.
 */
export async function createBooking(
  tx: Queryable,
  input: { studentId: string; idempotencyKey: string; request: BookingRequest }
): Promise<BookingResult> {
  const { studentId, idempotencyKey, request } = input;
  const hash = requestHash({ studentId, ...request });

  const prior = await tx.query<{ request_hash: string; response_body: BookingResult | null }>(
    `SELECT request_hash, response_body FROM idempotency_keys WHERE key = $1`,
    [idempotencyKey]
  );
  if (prior.rows[0]) {
    if (prior.rows[0].request_hash !== hash) {
      throw conflict("IDEMPOTENCY_KEY_REUSED", "This Idempotency-Key was used for a different request.");
    }
    if (prior.rows[0].response_body) return { ...prior.rows[0].response_body, replayed: true };
    throw conflict("REQUEST_IN_PROGRESS", "This booking is already being processed.");
  }

  const slot = await tx.query<{
    id: string;
    teacher_id: string;
    starts_at: string;
    duration_minutes: number;
    booking_id: string | null;
    teacher_status: string;
    provisional_sessions: number;
  }>(
    `SELECT s.id, s.teacher_id, s.starts_at, s.duration_minutes, s.booking_id,
            t.status AS teacher_status, t.provisional_sessions
       FROM availability_slots s
       JOIN teacher_profiles t ON t.user_id = s.teacher_id
      WHERE s.id = $1
      FOR UPDATE OF s`,
    [request.slotId]
  );
  const slotRow = slot.rows[0];
  if (!slotRow) throw new ApiError(404, "SLOT_NOT_FOUND", "That slot does not exist.");
  if (slotRow.booking_id) throw conflict("SLOT_TAKEN", "That slot was just booked. Pick another time.");
  if (new Date(slotRow.starts_at).getTime() <= Date.now()) {
    throw conflict("SLOT_IN_PAST", "That slot has already started. Pick a later time.");
  }
  if (slotRow.teacher_id === studentId) {
    throw conflict("SELF_BOOKING", "You cannot book your own session.");
  }
  if (!["provisional", "active"].includes(slotRow.teacher_status)) {
    throw conflict("TEACHER_UNAVAILABLE", "This teacher is not taking sessions right now.");
  }
  if (slotRow.teacher_status === "provisional" && slotRow.provisional_sessions >= 5) {
    throw conflict("TEACHER_UNAVAILABLE", "This teacher has reached their provisional session cap.");
  }

  const teaches = await tx.query(
    `SELECT 1 FROM teacher_subjects WHERE teacher_id = $1 AND subject_id = $2`,
    [slotRow.teacher_id, request.subjectId]
  );
  if (!teaches.rows[0]) {
    throw conflict("SUBJECT_MISMATCH", "This teacher does not teach that subject.");
  }

  const priorPair = await tx.query(
    `SELECT 1 FROM bookings
      WHERE student_id = $1 AND teacher_id = $2
        AND status NOT IN ('cancelled','refunded')
      LIMIT 1`,
    [studentId, slotRow.teacher_id]
  );
  const quote = quoteSessionPoisha(priorPair.rows.length === 0);

  const studentWallet = await getOrCreateAccount(tx, "student_wallet", studentId);
  const wallet = await tx.query<{ balance_poisha: string }>(
    `SELECT balance_poisha FROM ledger_accounts WHERE id = $1 FOR UPDATE`,
    [studentWallet]
  );
  if (Number(wallet.rows[0].balance_poisha) < quote.total) {
    throw new ApiError(402, "INSUFFICIENT_BALANCE", "Wallet balance is too low. Recharge and try again.");
  }

  const booking = await tx.query<{ id: string }>(
    `INSERT INTO bookings (
       student_id, teacher_id, subject_id, topic, slot_id, scheduled_at,
       duration_minutes, list_price_poisha, discount_poisha, paid_poisha,
       commission_poisha, teacher_payout_poisha, recording_consent)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     RETURNING id`,
    [
      studentId,
      slotRow.teacher_id,
      request.subjectId,
      request.topic,
      slotRow.id,
      slotRow.starts_at,
      slotRow.duration_minutes,
      quote.listPrice,
      quote.discount,
      quote.total,
      quote.commission,
      quote.teacherPayout,
      request.recordingConsent,
    ]
  );
  const bookingId = booking.rows[0].id;

  const claimed = await tx.query(
    `UPDATE availability_slots SET booking_id = $2 WHERE id = $1 AND booking_id IS NULL`,
    [slotRow.id, bookingId]
  );
  void claimed;

  const [bookingHold, promoExpense] = await Promise.all([
    getOrCreateAccount(tx, "booking_hold", null),
    getOrCreateAccount(tx, "promo_expense", null),
  ]);
  await postJournal(tx, {
    kind: "booking_hold",
    bookingId,
    idempotencyKey: `booking-hold:${bookingId}`,
    memo: `Session hold ${request.topic}`,
    lines: bookingHoldLines({
      studentWallet,
      bookingHold,
      promoExpense,
      paidPoisha: quote.total,
      discountPoisha: quote.discount,
    }),
  });

  await tx.query(
    `INSERT INTO outbox_events (topic, payload) VALUES
       ('booking.created', $1::jsonb),
       ('booking.reminder', $1::jsonb)`,
    [JSON.stringify({ bookingId, studentId, teacherId: slotRow.teacher_id, scheduledAt: slotRow.starts_at })]
  );

  const result: BookingResult = {
    bookingId,
    teacherId: slotRow.teacher_id,
    scheduledAt: new Date(slotRow.starts_at).toISOString(),
    paidPoisha: quote.total,
    discountPoisha: quote.discount,
    status: "booked",
    replayed: false,
  };

  await tx.query(
    `INSERT INTO idempotency_keys (key, user_id, route, request_hash, response_code, response_body)
     VALUES ($1, $2, 'POST /api/bookings', $3, 201, $4::jsonb)`,
    [idempotencyKey, studentId, hash, JSON.stringify(result)]
  );

  return result;
}
