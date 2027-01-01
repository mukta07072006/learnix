"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  ChevronRight,
  Clock,
  GraduationCap,
  Star,
  Wallet,
} from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { useApp, type SessionStatus } from "@/components/AppStore";
import { SUBJECTS } from "@/lib/domain/catalog";
import { tutorsForSubject } from "@/lib/domain/teachers";
import { quoteSession } from "@/lib/domain/pricing";
import { whenLabel, taka } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import type { SubjectId } from "@/lib/domain/types";

const STATUS_LABEL: Record<SessionStatus, string> = {
  booked: "Booked",
  in_progress: "Live",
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

export default function StudentDashboardPage() {
  const { ready, balance, sessions } = useApp();
  const [subjectId, setSubjectId] = useState<SubjectId>("hsc-physics");
  const [topic, setTopic] = useState<string | null>(null);

  const subject = SUBJECTS.find((item) => item.id === subjectId)!;
  const tutors = tutorsForSubject(subjectId);
  const quote = quoteSession(true);

  const completed = sessions.filter((session) => session.status === "completed");
  const upcoming = sessions.filter(
    (session) => session.status === "booked" || session.status === "in_progress"
  );
  const finished = sessions.filter(
    (session) => session.status !== "booked" && session.status !== "in_progress"
  );
  const completionRate = finished.length
    ? Math.round((completed.length / finished.length) * 100)
    : 0;
  const minutesLearned = completed.reduce(
    (total, session) => total + session.durationMinutes,
    0
  );

  // Study activity for the last 7 days, from the real bookings in the store.
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    return {
      label: day.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1),
      count: sessions.filter(
        (session) => new Date(session.scheduledAt).toDateString() === day.toDateString()
      ).length,
    };
  });
  const peak = Math.max(1, ...days.map((day) => day.count));

  const recent = [...sessions]
    .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime())
    .slice(0, 5);

  const ringRadius = 54;
  const ringLength = 2 * Math.PI * ringRadius;

  return (
    <ScreenShell width="wide">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700">
            Your dashboard
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold leading-tight text-navy sm:text-[32px]">
            Learning overview
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Your sessions, hours and wallet in one place.
          </p>
        </div>
        <a
          href="#find-teacher"
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Book a session
        </a>
      </div>

      {/* Stat cards */}
      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          href={ROUTES.wallet}
          className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white"
        >
          <span className="flex items-center justify-between text-[11px] text-white/80">
            Wallet balance <Wallet className="h-4 w-4 text-white/70" />
          </span>
          <p className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
            {ready ? taka(balance) : "..."}
          </p>
          <span className="mt-1 block text-[11px] text-white/70">Tap to add money</span>
        </Link>

        <article className="rounded-2xl border border-brand-100 bg-white p-4">
          <span className="flex items-center justify-between text-[11px] text-ink-muted">
            Sessions done <GraduationCap className="h-4 w-4 text-brand-500" />
          </span>
          <p className="mt-2 font-heading text-2xl font-bold text-navy sm:text-3xl">
            {ready ? completed.length : "-"}
          </p>
          <span className="mt-1 block text-[11px] text-ink-muted">All time</span>
        </article>

        <article className="rounded-2xl border border-brand-100 bg-white p-4">
          <span className="flex items-center justify-between text-[11px] text-ink-muted">
            Upcoming <CalendarClock className="h-4 w-4 text-brand-500" />
          </span>
          <p className="mt-2 font-heading text-2xl font-bold text-navy sm:text-3xl">
            {ready ? upcoming.length : "-"}
          </p>
          <span className="mt-1 block text-[11px] text-ink-muted">
            {upcoming.length === 1 ? "1 session booked" : `${upcoming.length} sessions booked`}
          </span>
        </article>

        <article className="rounded-2xl border border-brand-100 bg-white p-4">
          <span className="flex items-center justify-between text-[11px] text-ink-muted">
            Time learned <Clock className="h-4 w-4 text-brand-500" />
          </span>
          <p className="mt-2 font-heading text-2xl font-bold text-navy sm:text-3xl">
            {ready ? Math.round(minutesLearned / 6) / 10 : "-"}
            <span className="ml-1 text-sm font-medium text-ink-muted">h</span>
          </p>
          <span className="mt-1 block text-[11px] text-ink-muted">
            {minutesLearned} minutes total
          </span>
        </article>
      </section>

      {/* Activity and completion */}
      <section className="mt-3 grid gap-3 lg:grid-cols-[2fr_1fr]">
        <article className="rounded-2xl border border-brand-100 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-navy">Study activity</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] text-ink-muted">
              Last 7 days
            </span>
          </div>

          <div className="mt-5 flex items-end gap-2 sm:gap-3">
            {days.map((day, index) => {
              const height = Math.max(8, Math.round((day.count / peak) * 100));
              const today = index === days.length - 1;
              return (
                <div key={index} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-28 w-full items-end">
                    <div
                      style={{ height: `${height}%` }}
                      className={`w-full rounded-t-lg ${
                        today ? "bg-brand-500" : day.count > 0 ? "bg-brand-300" : "bg-brand-50"
                      }`}
                      title={`${day.count} sessions`}
                    />
                  </div>
                  <span
                    className={`text-[10px] ${today ? "font-semibold text-navy" : "text-ink-muted"}`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-ink-muted">
            {sessions.length === 0
              ? "No sessions in the last 7 days. Book one to start the chart."
              : "Bars show the sessions booked on each day."}
          </p>
        </article>

        <article className="rounded-2xl border border-brand-100 bg-white p-4 sm:p-5">
          <h2 className="font-heading text-base font-semibold text-navy">Attendance</h2>
          <div className="mt-2 flex items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-36 w-36" aria-hidden>
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke="#eaf2ff"
                strokeWidth="14"
              />
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke="#2f6feb"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={ringLength}
                strokeDashoffset={ringLength * (1 - completionRate / 100)}
                transform="rotate(-90 70 70)"
              />
              <text
                x="70"
                y="76"
                textAnchor="middle"
                className="fill-navy"
                style={{ fontSize: 24, fontWeight: 700 }}
              >
                {completionRate}%
              </text>
            </svg>
          </div>
          <p className="text-center text-[11px] text-ink-muted">
            {finished.length === 0
              ? "No finished sessions yet."
              : `${completed.length} of ${finished.length} sessions completed`}
          </p>
        </article>
      </section>

      {/* Find a teacher */}
      <section
        id="find-teacher"
        className="mt-3 scroll-mt-24 rounded-2xl border border-brand-100 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-base font-semibold text-navy">
              What are you stuck on?
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Pick a subject, then the exact topic.
            </p>
          </div>
          <span className="rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
            First session 50% off · {taka(quote.total)}
          </span>
        </div>

        <ul className="mt-4 flex flex-wrap gap-2">
          {SUBJECTS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  setSubjectId(item.id);
                  setTopic(null);
                }}
                className={`inline-flex rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  item.id === subjectId
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-brand-300 bg-white text-navy hover:border-brand-500 hover:text-brand-700"
                }`}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>

        <ul className="mt-3 flex flex-wrap gap-2">
          {subject.topics.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => setTopic(item === topic ? null : item)}
                className={`inline-flex rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  item === topic
                    ? "border-brand-700 bg-brand-50 text-brand-700"
                    : "border-brand-100 bg-white text-ink-muted hover:border-brand-300 hover:text-navy"
                }`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>

        {!ready ? (
          <p className="mt-4 text-sm text-ink-muted">Loading tutors...</p>
        ) : (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {tutors.map((tutor) => (
              <li key={tutor.id}>
                <Link
                  href={`${ROUTES.teacherProfile(tutor.id)}${topic ? `?topic=${encodeURIComponent(topic)}` : ""}`}
                  className="flex items-center gap-3 rounded-xl border border-brand-100 p-3 transition-colors hover:border-brand-300"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 font-heading text-xs font-semibold text-brand-700">
                    {tutor.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-navy">
                        {tutor.name}
                      </span>
                      {tutor.availableNow ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-1.5 py-0.5 text-[10px] font-medium text-success">
                          <span className="h-1.5 w-1.5 rounded-full bg-success" /> Now
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink-muted">
                      {tutor.expertise}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                      <Star className="h-3 w-3 fill-warning text-warning" />
                      {tutor.ratingAverage} ({tutor.ratingCount})
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent sessions */}
      <section className="mt-3 rounded-2xl border border-brand-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-semibold text-navy">Recent sessions</h2>
          <Link href={ROUTES.sessions} className="text-xs font-semibold text-brand-700">
            See all
          </Link>
        </div>

        {!ready ? (
          <p className="mt-3 text-sm text-ink-muted">Loading...</p>
        ) : recent.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No sessions yet. Book your first one above.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-brand-100">
            {recent.map((session) => (
              <li key={session.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy">{session.topic}</p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                    {whenLabel(session.scheduledAt)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    STATUS_STYLE[session.status]
                  }`}
                >
                  {STATUS_LABEL[session.status]}
                </span>
                <span className="w-14 shrink-0 text-right text-xs font-semibold text-navy">
                  {taka(session.paid)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </ScreenShell>
  );
}
