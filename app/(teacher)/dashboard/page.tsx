import { BadgeCheck, CalendarClock, Star, TrendingUp, Wallet } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";

export const metadata = { title: "Teacher dashboard" };

/**
 * Teacher dashboard. Numbers below are preview data until the teacher API is
 * wired to the database; the layout is the real contract: earnings, payout
 * status, visible commission, score with reasons (Blueprint 11.5).
 */
const UPCOMING = [
  { topic: "HSC Physics · Vectors", when: "Today, 7:30 PM", student: "Student · Chattogram" },
  { topic: "HSC Physics · Waves", when: "Today, 8:30 PM", student: "Student · Chattogram" },
  { topic: "HSC Math · Differentiation", when: "Tomorrow, 6:00 PM", student: "Student · Chattogram" },
];

const SCORE_EVENTS = [
  { delta: "+2", reason: "Joined on time, 12 sessions in a row" },
  { delta: "+1", reason: "Rated “Explained clearly” by a student" },
  { delta: "0", reason: "No missed sessions this month" },
];

export default function TeacherDashboardPage() {
  return (
    <ScreenShell
      eyebrow="Teacher"
      title="Dashboard"
      subtitle="Availability, upcoming sessions, earnings and score in one place. Preview data until the live teacher API is connected."
      width="wide"
    >
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="blue-panel rounded-[1.5rem] p-5 text-white">
          <p className="flex items-center justify-between text-xs text-white/80">
            Earnings balance <Wallet className="h-4 w-4" />
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">৳2,660</p>
          <p className="mt-1 text-xs text-white/75">Next payout after the dispute buffer</p>
        </article>
        <article className="soft-card rounded-[1.5rem] p-5">
          <p className="flex items-center justify-between text-xs text-ink-muted">
            Sessions taught <CalendarClock className="h-4 w-4 text-brand-500" />
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-navy">214</p>
          <p className="mt-1 text-xs text-ink-muted">3 upcoming</p>
        </article>
        <article className="soft-card rounded-[1.5rem] p-5">
          <p className="flex items-center justify-between text-xs text-ink-muted">
            Rating <Star className="h-4 w-4 text-brand-500" />
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-navy">4.9</p>
          <p className="mt-1 text-xs text-ink-muted">57 rated sessions</p>
        </article>
        <article className="soft-card rounded-[1.5rem] p-5">
          <p className="flex items-center justify-between text-xs text-ink-muted">
            Reliability score <TrendingUp className="h-4 w-4 text-brand-500" />
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-navy">98</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-success">
            <BadgeCheck className="h-3.5 w-3.5" /> Verified · Top Rated
          </p>
        </article>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <article className="soft-card rounded-[1.75rem] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-navy">Upcoming sessions</h2>
            <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
              Available now
            </span>
          </div>
          <ul className="mt-4 space-y-2">
            {UPCOMING.map((session) => (
              <li
                key={`${session.topic}-${session.when}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-navy">{session.topic}</p>
                  <p className="text-xs text-ink-muted">{session.student}</p>
                </div>
                <span className="text-xs font-medium text-brand-700">{session.when}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Commission is 20% (৳35 of a ৳175 session). You receive ৳133 per
            session, shown before you accept any slot. Terms never change silently.
          </p>
        </article>

        <article className="soft-card rounded-[1.75rem] p-5 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-navy">Score, with reasons</h2>
          <ul className="mt-4 space-y-3">
            {SCORE_EVENTS.map((event) => (
              <li key={event.reason} className="flex gap-3 text-sm">
                <span className="flex h-7 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                  {event.delta}
                </span>
                <span className="text-ink-muted">{event.reason}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-muted">
            Every score change shows its reason. No silent penalties.
          </p>
        </article>
      </section>
    </ScreenShell>
  );
}
