/**
 * Learnix domain model (Blueprint 10, corrected).
 *
 * Rules kept in the type layer, not only in code comments:
 * - One session state list, shared by booking and the session room.
 * - Money is integer taka (poisha only if a gateway forces it). Never floats.
 * - Every balance change has a ledger row with an idempotency key.
 * - A slot is unique per teacher by (teacherId, startAt) in the database.
 */

export type Id = string;
export type Taka = number; // integer, BDT
export type IsoDate = string; // ISO 8601, UTC in storage

/* ---------------------------------------------------------------- users */

export type UserRole = "student" | "teacher" | "admin";

/** Teacher states. "provisional" = passed screening, still capped. */
export type TeacherStatus = "pending" | "provisional" | "active" | "inactive" | "rejected";

export interface User {
  id: Id;
  role: UserRole;
  name: string;
  /** E.164, e.g. +8801XXXXXXXXX. Primary login identity. */
  phone: string;
  email?: string;
  /** Admin only. Never exposed by search or profile responses. */
  nidImageKey?: string;
  city: string;
  createdAt: IsoDate;
}

export interface StudentProfile {
  userId: Id;
  walletBalance: Taka;
  /** Guards the first-session discount abuse rule. */
  onboardingCreditsUsed: number;
}

export interface TeacherProfile {
  userId: Id;
  subjects: SubjectId[];
  /** Short screen-visible credential line, e.g. "BUET CSE, 3rd year". */
  expertise: string;
  nidVerified: boolean;
  status: TeacherStatus;
  /** Payout destination. Required before the first payout, not before approval. */
  payoutPhone?: string;
  /** Sessions completed while provisional. Blocked at PROVISIONAL_SESSION_CAP. */
  provisionalSessions: number;
  reliabilityScore: number;
  ratingAverage: number;
  ratingCount: number;
  city: string;
  /** Derived: any slot in the next 60 minutes. Shown as the green dot. */
  availableNow: boolean;
}

/* ----------------------------------------------------------- scheduling */

export interface AvailabilitySlot {
  id: Id;
  teacherId: Id;
  /** UTC start. Unique per teacher: this is the double-booking guard. */
  startAt: IsoDate;
  durationMinutes: number;
  /** Set by the booking transaction. A booked slot cannot be booked again. */
  bookingId?: Id;
}

/* ------------------------------------------------------------- booking */

export type BookingStatus =
  | "booked"
  | "teacher_joined"
  | "student_joined"
  | "in_progress"
  | "completed"
  | "no_show_student"
  | "no_show_teacher"
  | "cancelled"
  | "disputed"
  | "refunded";

/** Only these states may become terminal. Used by the state machine. */
export const TERMINAL_BOOKING_STATUSES: readonly BookingStatus[] = [
  "completed",
  "no_show_student",
  "no_show_teacher",
  "cancelled",
  "refunded",
];

export interface Booking {
  id: Id;
  studentId: Id;
  teacherId: Id;
  subject: SubjectId;
  topic: string;
  slotId: Id;
  scheduledAt: IsoDate;
  durationMinutes: number;
  /** Snapshot of the price at booking time. Never re-read from settings. */
  price: Taka;
  commission: Taka;
  teacherPayout: Taka;
  firstSessionDiscount: Taka;
  status: BookingStatus;
  videoRoomId?: string;
  recordingConsent: boolean;
  /** Set with a single conditional update, so two joins cannot both win. */
  teacherJoinedAt?: IsoDate;
  studentJoinedAt?: IsoDate;
  endedAt?: IsoDate;
  createdAt: IsoDate;
}

/* ---------------------------------------------------------------- money */

export type WalletTransactionType =
  | "recharge"
  | "booking_payment"
  | "refund"
  | "payout"
  | "commission";

export type WalletTransactionStatus = "pending" | "completed" | "failed";

export interface WalletTransaction {
  userId: Id;
  type: WalletTransactionType;
  /** Signed: credit is positive, debit is negative. */
  amount: Taka;
  balanceAfter: Taka;
  bookingId?: Id;
  gatewayTransactionId?: string;
  /** Unique: repeated gateway callbacks must not move money twice. */
  idempotencyKey: string;
  status: WalletTransactionStatus;
  note?: string;
  createdAt: IsoDate;
}

export type PaymentStatus = "held" | "released_to_teacher" | "refunded" | "failed";

export interface Payment {
  id: Id;
  bookingId: Id;
  amount: Taka;
  gateway: "bkash";
  gatewayTransactionId?: string;
  status: PaymentStatus;
  /** When the dispute window closes and the payout may run. */
  releasableAt: IsoDate;
  createdAt: IsoDate;
}

/* ---------------------------------------------------------- quality */

export interface Review {
  id: Id;
  bookingId: Id;
  studentId: Id;
  teacherId: Id;
  /** 1-5, integer. */
  rating: number;
  tags: ReviewTag[];
  comment?: string;
  createdAt: IsoDate;
}

export type ReviewTag =
  | "explained_clearly"
  | "patient"
  | "went_too_fast"
  | "seemed_unprepared"
  | "good_value";

export interface ScoreEvent {
  id: Id;
  teacherId: Id;
  /** Points added or removed. Always paired with a reason. */
  delta: number;
  /** Shown to the teacher verbatim. */
  reason: string;
  bookingId?: Id;
  createdAt: IsoDate;
}

/* ---------------------------------------------------------- catalog */

export type SubjectId = "hsc-physics" | "hsc-chemistry" | "hsc-math";
