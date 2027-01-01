"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  Clock3,
  Eye,
  EyeOff,
  ShieldCheck,
  Star,
  TrendingUp,
  Video,
  Wallet,
} from "lucide-react";
import {
  AvailabilityDot,
  Avatar,
  Eyebrow,
  Logo,
  PageHeader,
  Rating,
  VerifiedName,
} from "@/components/design/ui";
import { ROUTES } from "@/lib/site";

/**
 * Teacher dashboard, redesigned from zero (Blueprint 11.5).
 * Preview data + local state until the teacher API is connected:
 * availability toggles and the go-inactive switch work in this browser only.
 */

const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"] as const;
const TIMES = ["4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"] as const;

const UPCOMING = [
  { id: "s1", topic: "HSC Physics · Vectors", when: "Today, 7:00 PM", student: "Student · Chattogram", paid: 133 },
  { id: "s2", topic: "HSC Physics · Waves", when: "Today, 8:00 PM", student: "Student · Chattogram", paid: 133 },
  { id: "s3", topic: "HSC Math · Differentiation", when: "Tomorrow, 6:00 PM", student: "Student · Chattogram", paid: 133 },
];

const SCORE_EVENTS = [
  { delta: "+2", reason: "Joined on time for every booked session this week" },
  { delta: "+1", reason: "Student tag: “Explained clearly” on Vectors" },
  { delta: "0", reason: "No missed sessions. Score unchanged." },
];

const PAYOUTS = [
  { id: "p1", label: "3 sessions · Physics", amount: 399, status: "Releases after buffer", tone: "warning" },
  { id: "p2", label: "5 sessions · Math", amount: 665, status: "Paid to bKash", tone: "success" },
  { id: "p3", label: "2 sessions · Physics", amount: 266, status: "In dispute window", tone: "warning" },
] as const;

function TopBar() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-5">
      <div className="glass-card mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2">
        <Link href={ROUTES.landing} aria-label="Learnix home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link href={ROUTES.tutorApply} className="hidden rounded-full px-4 py-2 text-ink-muted transition hover:text-navy sm:block">
            Teach
          </Link>
          <span className="rounded-full bg-brand-50 px-4 py-2 font-semibold text-brand-700">Dashboard</span>
          <span className="ml-1 hidden rounded-full bg-warning/10 px-3 py-1.5 text-[11px] font-semibold text-warning md:block">
            Preview data
          </span>
        </nav>
      </div>
    </header>
  );
}

export default function TeacherDashboardPage() {
  const [active, setActive] = useState(true);
  const [slots, setSlots] = useState<Set<string>>(
    () => new Set(["Sat-7:00 PM", "Sat-8:00 PM", "Sun-7:00 PM", "Mon-6:00 PM", "Tue-7:00 PM", "Wed-8:00 PM", "Thu-7:00 PM"])
  );
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const toggleSlot = (key: string) => {
    setSavedNote(null);
    setSlots((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const provisionalDone = 3;
  const provisionalCap = 5;
  const earnings = useMemo(() => PAYOUTS.reduce((sum, p) => sum + p.amount, 0), []);

  return (
    <div className="min-h-dvh bg-surface pb-20">
      <TopBar />
      <main className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="rise-in">
          <PageHeader
            eyebrow="Teacher dashboard"
            title="Your teaching,"
            accent="in one place"
            sub="Availability, upcoming sessions, earnings and your reliability score. Preview data until the live teacher API is connected."
            action={
              <button
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => setActive((v) => !v)}
                className={`inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold transition ${
                  active ? "btn-primary" : "btn-ghost"
                }`}
              >
                {active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                {active ? "Visible in search" : "Hidden — go active"}
                <span
                  aria-hidden
                  className={`relative h-5 w-9 rounded-full transition ${active ? "bg-white/30" : "bg-brand-100"}`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                      active ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </span>
              </button>
            }
          />
        </div>

        {!active ? (
          <p className="mt-5 rounded-[1.25rem] bg-warning/10 px-5 py-4 text-sm font-medium text-navy">
            You are inactive. Students cannot find or book you until you go active again.
            Already-booked sessions below still happen.
          </p>
        ) : null}

        {/* Profile + earnings hero */}
        <section className="blue-panel relative mt-8 overflow-hidden rounded-[2rem] p-5 sm:p-8">
          <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
          <div className="relative grid items-stretch gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
            <article className="glass-card rounded-[1.75rem] p-6">
              <div className="flex items-start gap-4">
                <Avatar name="Nabil Hasan" size="lg" />
                <div className="min-w-0">
                  <VerifiedName name="Nabil Hasan" className="font-heading text-xl font-bold text-navy" />
                  <p className="mt-0.5 text-sm text-ink-muted">BUET EEE, 3rd year · HSC Physics, Math</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Rating value={4.9} count={12} />
                    <AvailabilityDot available={active} />
                  </div>
                </div>
              </div>
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink-muted">Provisional sessions</span>
                  <span className="font-semibold text-navy">
                    {provisionalDone} of {provisionalCap}
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand-50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
                    style={{ width: `${(provisionalDone / provisionalCap) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {provisionalCap - provisionalDone} more sessions, then a quick review moves you to
                  full status with no cap.
                </p>
              </div>
            </article>

            <article className="glass-card rounded-[1.75rem] p-6">
              <p className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                Earnings balance <Wallet className="h-4 w-4 text-brand-500" />
              </p>
              <p className="mt-3 font-heading text-4xl font-bold tracking-tight text-navy">
                ৳{earnings.toLocaleString("en-US")}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Shows the moment a session completes. Real bKash payout releases
                after the dispute buffer.
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
                <ShieldCheck className="h-3.5 w-3.5" /> ৳133 of every ৳175 is yours
              </p>
            </article>

            <article className="glass-card rounded-[1.75rem] p-6">
              <p className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                Reliability score <TrendingUp className="h-4 w-4 text-brand-500" />
              </p>
              <p className="mt-3 font-heading text-4xl font-bold tracking-tight text-navy">98</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-success">
                <BadgeCheck className="h-3.5 w-3.5" /> On-time for every session
              </p>
              <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                Every change below carries its reason. No silent penalties, ever.
              </p>
            </article>
          </div>
        </section>

        {/* Availability editor */}
        <section className="soft-card mt-6 rounded-[2rem] p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Eyebrow>Weekly availability</Eyebrow>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
                Tap the slots you can <span className="text-brand-500">teach</span>
              </h2>
              <p className="mt-1.5 max-w-lg text-sm text-ink-muted">
                Each slot is one 30-minute session. Students only see open slots;
                a booked slot can never be booked twice.
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
              {slots.size} open slots / week
            </span>
          </div>

          <div className={active ? "" : "pointer-events-none opacity-40"} aria-disabled={!active}>
            <div className="mt-6 space-y-2.5">
              {DAYS.map((day) => (
                <div key={day} className="flex flex-wrap items-center gap-2">
                  <span className="w-10 shrink-0 font-heading text-sm font-bold text-navy">{day}</span>
                  {TIMES.map((time) => {
                    const key = `${day}-${time}`;
                    const on = slots.has(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={on}
                        data-active={on}
                        onClick={() => toggleSlot(key)}
                        className="chip"
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="btn-primary px-6 py-3 text-sm"
                onClick={() =>
                  setSavedNote(
                    `Preview only: ${slots.size} weekly slots selected in this browser. Nothing was saved to a server yet.`
                  )
                }
              >
                Save availability
              </button>
              {savedNote ? <p className="text-xs font-medium text-ink-muted">{savedNote}</p> : null}
            </div>
          </div>
        </section>

        {/* Upcoming + score */}
        <section className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <article className="soft-card rounded-[2rem] p-5 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-navy">
                Upcoming <span className="text-brand-500">sessions</span>
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                <CalendarClock className="h-3.5 w-3.5" /> {UPCOMING.length} booked
              </span>
            </div>
            <ul className="mt-5 space-y-3">
              {UPCOMING.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-surface px-5 py-4"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Video className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-base font-bold text-navy">{session.topic}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3.5 w-3.5" /> {session.when}
                      </span>
                      <span>{session.student}</span>
                      <span className="font-semibold text-success">You earn ৳{session.paid}</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-muted ring-1 ring-brand-100">
                    Join opens 10 min before
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-ink-muted">
              Student camera stays off; you teach on video + whiteboard. Sessions are
              recorded with consent, and contact details are never shared either way.
            </p>
          </article>

          <article className="soft-card rounded-[2rem] p-5 sm:p-8">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-navy">
              Score, <span className="text-brand-500">with reasons</span>
            </h2>
            <ul className="mt-5 space-y-4">
              {SCORE_EVENTS.map((event) => (
                <li key={event.reason} className="flex gap-3">
                  <span
                    className={`flex h-8 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      event.delta.startsWith("+")
                        ? "bg-success/10 text-success"
                        : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    {event.delta}
                  </span>
                  <p className="text-sm leading-relaxed text-ink-muted">{event.reason}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-[1.5rem] bg-brand-50 px-5 py-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> Teaching quality
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Tracked separately from punctuality: “Explained clearly” and
                “Patient” are your most common student tags.
              </p>
            </div>
          </article>
        </section>

        {/* Earnings / payout transparency */}
        <section className="soft-card mt-6 rounded-[2rem] p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Eyebrow>Fair terms, published</Eyebrow>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
                Where every <span className="text-brand-500">৳175</span> goes
              </h2>
            </div>
            <p className="text-xs font-medium text-ink-muted">
              Commission never changes silently. Any change comes with notice and a reason.
            </p>
          </div>

          <div className="mt-6 grid gap-3 text-center sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-surface px-5 py-6">
              <p className="font-heading text-3xl font-bold text-navy">৳175</p>
              <p className="mt-1 text-xs font-medium text-ink-muted">Student pays per session</p>
            </div>
            <div className="blue-panel relative overflow-hidden rounded-[1.5rem] px-5 py-6 text-white sm:-translate-y-2">
              <p className="font-heading text-3xl font-bold">৳133</p>
              <p className="mt-1 text-xs font-medium text-white/85">You receive, every session</p>
            </div>
            <div className="rounded-[1.5rem] bg-surface px-5 py-6">
              <p className="font-heading text-3xl font-bold text-navy">20%</p>
              <p className="mt-1 text-xs font-medium text-ink-muted">
                Platform commission (৳35) + gateway reserve
              </p>
            </div>
          </div>

          <ul className="mt-6 divide-y divide-brand-50">
            {PAYOUTS.map((payout) => (
              <li key={payout.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-navy">{payout.label}</p>
                  <p className="text-xs text-ink-muted">{payout.status}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      payout.tone === "success"
                        ? "bg-success/10 text-success"
                        : "bg-warning/10 text-warning"
                    }`}
                  >
                    {payout.tone === "success" ? "Paid" : "Pending"}
                  </span>
                  <span className="font-heading text-base font-bold text-navy">৳{payout.amount}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
