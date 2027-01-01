"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Star, Video, X } from "lucide-react";
import { useApp, type DemoSession, type SessionStatus } from "@/components/AppStore";
import {
  Avatar,
  EmptyState,
  PageHeader,
  PrimaryLink,
  VerifiedName,
} from "@/components/design/ui";
import { countdown, joinOpensAt, joinPhase } from "@/lib/domain/sessionRules";
import { tutorById } from "@/lib/domain/teachers";
import { taka, whenLabel } from "@/lib/format";
import { ROUTES } from "@/lib/site";

const STATUS: Record<SessionStatus, { label: string; className: string }> = {
  booked: { label: "Booked", className: "bg-brand-50 text-brand-700" },
  in_progress: { label: "Live now", className: "bg-success/10 text-success" },
  completed: { label: "Completed", className: "bg-slate-100 text-slate-600" },
  cancelled: { label: "Cancelled · refunded", className: "bg-danger/10 text-danger" },
  expired: { label: "Expired", className: "bg-slate-100 text-slate-600" },
  no_show: { label: "No-show", className: "bg-warning/10 text-warning" },
};

type Filter = "upcoming" | "past" | "all";

/**
 * Sessions list: state pills, live join countdown (store clock, never an
 * impure render-time Date.now), cancel before the room opens, rate after.
 */
export default function SessionsPage() {
  const { ready, now, sessions, cancelSession } = useApp();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...sessions].sort((a, b) => {
        const rank = (s: DemoSession) =>
          s.status === "in_progress" ? 0 : s.status === "booked" ? 1 : 2;
        return rank(a) - rank(b) || +new Date(a.scheduledAt) - +new Date(b.scheduledAt);
      }),
    [sessions]
  );
  const visible = sorted.filter((s) =>
    filter === "all"
      ? true
      : filter === "upcoming"
        ? s.status === "booked" || s.status === "in_progress"
        : s.status !== "booked" && s.status !== "in_progress"
  );

  return (
    <div className="rise-in">
      <PageHeader
        eyebrow="Your sessions"
        title="Booked, live and"
        accent="done"
        sub="Join opens 10 minutes before your slot. Cancel free, with a full refund, until then."
        action={<PrimaryLink href={ROUTES.studentHome}>Book a session</PrimaryLink>}
      />

      <div className="mt-7 inline-flex gap-1 rounded-full bg-brand-50 p-1.5" role="tablist" aria-label="Filter sessions">
        {(
          [
            ["upcoming", "Upcoming"],
            ["past", "Past"],
            ["all", "All"],
          ] as [Filter, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            role="tab"
            aria-selected={filter === value}
            onClick={() => setFilter(value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === value
                ? "bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_12px_24px_-12px_rgba(0,102,255,.9)]"
                : "text-ink-muted hover:text-navy"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!ready ? (
        <div className="mt-6 space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="soft-card h-32 animate-pulse rounded-[1.75rem]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={filter === "upcoming" ? "No upcoming sessions" : "Nothing here yet"}
            body="Stuck on a topic? Pick a subject, tap the exact chapter, and a verified teacher can be with you in minutes."
            action={<PrimaryLink href={ROUTES.studentHome}>Find a teacher</PrimaryLink>}
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((session) => {
            const tutor = tutorById(session.teacherId);
            const phase = joinPhase(session.scheduledAt, now, session.durationMinutes);
            const canJoin = session.status === "in_progress" || (session.status === "booked" && phase === "open");
            const canCancel = session.status === "booked" && now < joinOpensAt(session.scheduledAt);
            const status = STATUS[session.status];

            return (
              <li key={session.id} className="soft-card rounded-[1.75rem] p-5">
                <div className="flex flex-wrap items-start gap-4">
                  {tutor ? <Avatar name={tutor.name} /> : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-base font-bold text-navy">{session.topic}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {tutor ? <VerifiedName name={tutor.name} /> : "Teacher"}
                      {tutor ? ` · ${tutor.expertise}` : ""}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="h-3.5 w-3.5" />
                        {whenLabel(session.scheduledAt)} · {session.durationMinutes} min
                      </span>
                      <span>Paid {taka(session.paid)}</span>
                      {session.reviewed && session.rating ? (
                        <span className="inline-flex items-center gap-1 font-medium text-navy">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          You rated {session.rating}/5
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${status.className}`}>
                    {status.label}
                  </span>
                </div>

                {session.resolution ? (
                  <p className="mt-4 rounded-2xl bg-surface px-4 py-3 text-sm leading-relaxed text-ink-muted">
                    {session.resolution}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {canJoin ? (
                    <Link href={ROUTES.session(session.id)} className="btn-primary px-5 py-2.5 text-sm">
                      <Video className="h-4 w-4" />
                      {session.status === "in_progress" ? "Rejoin room" : "Join room"}
                    </Link>
                  ) : session.status === "booked" ? (
                    <span className="rounded-full bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700">
                      Room opens in {countdown(joinOpensAt(session.scheduledAt) - now)}
                    </span>
                  ) : null}

                  {session.status === "completed" && !session.reviewed ? (
                    <Link href={ROUTES.rate(session.id)} className="btn-primary px-5 py-2.5 text-sm">
                      <Star className="h-4 w-4" /> Rate your teacher
                    </Link>
                  ) : null}

                  {canCancel ? (
                    confirmCancel === session.id ? (
                      <span className="inline-flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-medium text-navy">
                          Cancel and refund {taka(session.paid)}?
                        </span>
                        <button
                          onClick={() => {
                            cancelSession(session.id);
                            setConfirmCancel(null);
                          }}
                          className="rounded-full bg-danger px-4 py-2 text-sm font-semibold text-white"
                        >
                          Yes, cancel
                        </button>
                        <button
                          onClick={() => setConfirmCancel(null)}
                          className="btn-ghost px-4 py-2 text-sm"
                        >
                          Keep it
                        </button>
                      </span>
                    ) : (
                      <button
                        onClick={() => setConfirmCancel(session.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-danger transition hover:bg-danger/10"
                      >
                        <X className="h-4 w-4" /> Cancel free
                      </button>
                    )
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
