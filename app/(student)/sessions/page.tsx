"use client";

import Link from "next/link";
import { CalendarClock, Clock, Star } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { useApp, type SessionStatus } from "@/components/AppStore";
import { tutorById } from "@/lib/domain/teachers";
import { whenLabel } from "@/lib/format";
import { countdown, joinClosesAt, joinOpensAt, joinPhase } from "@/lib/domain/sessionRules";
import { ROUTES } from "@/lib/site";

const STATUS_LABEL: Record<SessionStatus, string> = {
  booked: "Booked",
  in_progress: "Live now",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
  no_show: "No-show",
};

const STATUS_STYLE: Record<SessionStatus, string> = {
  booked: "bg-brand-50 text-brand-700",
  in_progress: "bg-success/10 text-success",
  completed: "bg-slate-100 text-slate-600",
  cancelled: "bg-danger/10 text-danger",
  expired: "bg-slate-100 text-slate-600",
  no_show: "bg-danger/10 text-danger",
};

export default function SessionsPage() {
  const { ready, now, sessions, cancelSession } = useApp();
  const at = now || Date.now();

  return (
    <ScreenShell
      eyebrow="Your sessions"
      title="Sessions"
      subtitle="Every booking, with its state. Join from here when the time comes."
    >
      {!ready ? (
        <p className="text-sm text-ink-muted">Loading...</p>
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-300 bg-white p-6 text-center">
          <CalendarClock className="mx-auto h-6 w-6 text-brand-500" />
          <p className="mt-2 text-sm font-medium text-navy">No sessions yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Pick a topic and a tutor. Most sessions start within the hour.
          </p>
          <Link
            href={ROUTES.studentHome}
            className="mt-4 inline-flex rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Find a tutor
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
            const tutor = tutorById(session.teacherId);
            const phase = joinPhase(session.scheduledAt, at, session.durationMinutes);
            const endsAt = joinClosesAt(session.scheduledAt, session.durationMinutes);

            return (
              <li key={session.id} className="rounded-2xl border border-brand-100 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">
                      {tutor?.name ?? "Tutor"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {session.topic} · {whenLabel(session.scheduledAt)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      STATUS_STYLE[session.status]
                    }`}
                  >
                    {STATUS_LABEL[session.status]}
                  </span>
                </div>

                {session.resolution ? (
                  <p className="mt-2 text-xs text-ink-muted">{session.resolution}</p>
                ) : null}

                <div className="mt-3 flex items-center gap-2">
                  {session.status === "in_progress" ? (
                    <Link
                      href={ROUTES.session(session.id)}
                      className="flex-1 rounded-full bg-brand-500 px-4 py-2 text-center text-xs font-semibold text-white"
                    >
                      Back to room
                    </Link>
                  ) : null}

                  {session.status === "booked" && phase === "open" ? (
                    <Link
                      href={ROUTES.session(session.id)}
                      className="flex-1 rounded-full bg-brand-500 px-4 py-2 text-center text-xs font-semibold text-white"
                    >
                      Join room · {countdown(endsAt - at)} left
                    </Link>
                  ) : null}

                  {session.status === "booked" && phase === "locked" ? (
                    <>
                      <span className="flex-1 rounded-full bg-slate-100 px-4 py-2 text-center text-xs font-semibold text-slate-500">
                        Join opens in {countdown(joinOpensAt(session.scheduledAt) - at)}
                      </span>
                      <button
                        type="button"
                        onClick={() => cancelSession(session.id)}
                        className="rounded-full border border-brand-300 px-4 py-2 text-xs font-semibold text-brand-700"
                      >
                        Cancel
                      </button>
                    </>
                  ) : null}

                  {session.status === "completed" && !session.reviewed ? (
                    <Link
                      href={ROUTES.rate(session.id)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-full border border-brand-300 px-4 py-2 text-xs font-semibold text-brand-700"
                    >
                      <Star className="h-3.5 w-3.5" /> Rate
                    </Link>
                  ) : null}

                  {session.reviewed ? (
                    <span className="flex items-center gap-1 text-xs text-ink-muted">
                      <Star className="h-3.5 w-3.5 text-brand-500" /> Rating sent. Thank you.
                    </span>
                  ) : null}

                  {session.status === "expired" || session.status === "no_show" ? (
                    <Link
                      href={ROUTES.studentHome}
                      className="flex-1 rounded-full border border-brand-300 px-4 py-2 text-center text-xs font-semibold text-brand-700"
                    >
                      Book another session
                    </Link>
                  ) : null}
                </div>

                {session.status === "booked" && phase === "locked" ? (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <Clock className="h-3 w-3" /> Join opens 10 minutes before the start. Late
                    join works until the session ends. Free cancel until the window opens.
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </ScreenShell>
  );
}
