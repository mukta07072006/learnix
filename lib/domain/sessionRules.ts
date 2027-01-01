/**
 * Join-window rules for a booked session.
 *
 * - The join button opens 10 minutes before the slot.
 * - The room stays open until the session ends, so a late join still works.
 * - After the end time the booking settles by itself and the money is settled.
 *
 * The functions here are pure, so the rule is the same on every screen.
 */

export const JOIN_OPENS_EARLY_MS = 10 * 60_000;
export const DEFAULT_DURATION_MINUTES = 30;

export type JoinPhase = "locked" | "open" | "closed";

export function joinOpensAt(scheduledAt: string): number {
  return new Date(scheduledAt).getTime() - JOIN_OPENS_EARLY_MS;
}

/** The room closes when the session ends, not before. */
export function joinClosesAt(
  scheduledAt: string,
  durationMinutes: number = DEFAULT_DURATION_MINUTES
): number {
  return new Date(scheduledAt).getTime() + durationMinutes * 60_000;
}

export function joinPhase(
  scheduledAt: string,
  now: number,
  durationMinutes: number = DEFAULT_DURATION_MINUTES
): JoinPhase {
  if (now < joinOpensAt(scheduledAt)) return "locked";
  if (now < joinClosesAt(scheduledAt, durationMinutes)) return "open";
  return "closed";
}

/** "1h 05m", "4m 12s", "38s". Never negative. */
export function countdown(ms: number): string {
  const left = Math.max(0, ms);
  const totalSeconds = Math.floor(left / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

export interface MissedOutcome {
  status: "expired" | "no_show";
  /** Who was absent, when one side was present. */
  noShowBy?: "student" | "teacher";
  /** Money to put back in the wallet. */
  refund: number;
  /** Short wallet history line. */
  note: string;
  /** Full sentence for the session screen. */
  resolution: string;
}

/**
 * Settle a booking whose join window closed with nobody in a live session.
 * The teacher's time is only charged when there is proof the teacher joined.
 */
export function settleMissedSession(input: {
  paid: number;
  studentJoined: boolean;
  teacherJoined: boolean;
}): MissedOutcome {
  const { paid, studentJoined, teacherJoined } = input;

  if (teacherJoined && !studentJoined) {
    return {
      status: "no_show",
      noShowBy: "student",
      refund: 0,
      note: "No refund: you did not join",
      resolution:
        "No-show: you did not join during the session. Your teacher was in the room, so there is no refund.",
    };
  }

  if (studentJoined && !teacherJoined) {
    return {
      status: "no_show",
      noShowBy: "teacher",
      refund: paid,
      note: "Refund: teacher did not join",
      resolution:
        "No-show: your teacher did not join. The full amount is back in your wallet.",
    };
  }

  if (studentJoined && teacherJoined) {
    return {
      status: "expired",
      refund: paid,
      note: "Refund: session did not start",
      resolution:
        "You were both in the room, but the session did not start. The full amount is back in your wallet.",
    };
  }

  return {
    status: "expired",
    refund: paid,
    note: "Refund: nobody joined",
    resolution:
      "Expired: nobody joined during the session. The full amount is back in your wallet.",
  };
}
