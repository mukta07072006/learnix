"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  GraduationCap,
  ShieldCheck,
  Star,
  Timer,
} from "lucide-react";
import { useApp } from "@/components/AppStore";
import {
  AvailabilityDot,
  Avatar,
  EmptyState,
  Eyebrow,
  PrimaryLink,
  Rating,
  VerifiedName,
} from "@/components/design/ui";
import { subjectById } from "@/lib/domain/catalog";
import { quoteSession } from "@/lib/domain/pricing";
import { slotsFor } from "@/lib/domain/slots";
import { tutorById } from "@/lib/domain/teachers";
import { dayLabel, slotLabel, taka } from "@/lib/format";
import { ROUTES } from "@/lib/site";

const QUALITY_TAGS = ["Explained clearly", "Patient", "Good value", "Went too fast"];

/**
 * Teacher profile (Blueprint 11.5): credentials, rating/tags, reliability
 * signals, available slots, and a sticky price + book bar so the price is
 * never out of sight before commitment.
 */
export default function TeacherProfilePage() {
  const { teacherId } = useParams<{ teacherId: string }>();
  const { ready, sessions } = useApp();
  const tutor = tutorById(teacherId);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);

  const slots = useMemo(() => (tutor && ready ? slotsFor(tutor.id, 6) : []), [tutor, ready]);
  const quote = quoteSession(true);
  const myRated = sessions.filter(
    (s) => s.teacherId === teacherId && s.reviewed && typeof s.rating === "number"
  );

  if (!tutor) {
    return (
      <EmptyState
        title="Teacher not found"
        body="This teacher may have gone inactive. Browse who is available now instead."
        action={<PrimaryLink href={ROUTES.studentHome}>Find a teacher</PrimaryLink>}
      />
    );
  }

  const bookHref = `${ROUTES.book(tutor.id)}?${new URLSearchParams({
    ...(slotId ? { slot: slotId } : {}),
    ...(topic ? { topic } : {}),
  }).toString()}`;

  return (
    <div className="rise-in pb-24 lg:pb-0">
      <Link
        href={ROUTES.studentHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> All teachers
      </Link>

      {/* Identity panel */}
      <section className="blue-panel relative mt-4 overflow-hidden rounded-[2rem] px-5 py-8 text-white sm:px-8">
        <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={tutor.name} size="lg" />
          <div className="min-w-0 flex-1">
            <Eyebrow light>Verified teacher</Eyebrow>
            <h1 className="mt-2.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              <VerifiedName name={tutor.name} />
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
              <GraduationCap className="h-4 w-4" /> {tutor.expertise}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <AvailabilityDot available={tutor.availableNow} />
              {tutor.subjects.map((id) => (
                <span
                  key={id}
                  className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-white/35"
                >
                  {subjectById(id)?.name ?? id}
                </span>
              ))}
            </div>
          </div>
          <div className="glass-card rounded-3xl px-5 py-4 text-navy">
            <Rating value={tutor.ratingAverage} count={tutor.ratingCount} />
            <p className="mt-1 text-xs text-ink-muted">{tutor.sessionsTaught} sessions taught</p>
            <p className="mt-2 font-heading text-xl font-bold">
              {taka(quote.total)}{" "}
              <span className="text-xs font-medium text-ink-muted line-through">
                {taka(quote.listPrice)}
              </span>
            </p>
            <p className="text-[11px] text-ink-muted">first session · 30 min</p>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <section className="soft-card rounded-[1.75rem] p-5 sm:p-6">
            <h2 className="font-heading text-lg font-bold text-navy">How I teach</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{tutor.bio}</p>
            <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Topics I can unstick
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {tutor.topics.map((item) => (
                <button
                  key={item}
                  aria-pressed={topic === item}
                  onClick={() => setTopic(topic === item ? null : item)}
                  className="chip"
                  data-active={topic === item}
                >
                  {item}
                </button>
              ))}
            </div>
            {topic ? (
              <p className="mt-3 text-xs font-medium text-success">
                {topic} selected — it will be pre-filled on the booking screen.
              </p>
            ) : null}
          </section>

          <section className="soft-card rounded-[1.75rem] p-5 sm:p-6">
            <h2 className="font-heading text-lg font-bold text-navy">Trust &amp; reliability</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3">
                <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
                <span className="text-ink-muted">
                  <strong className="font-semibold text-navy">Identity verified.</strong>{" "}
                  NID and credentials checked before the first session.
                </span>
              </li>
              <li className="flex gap-3">
                <Timer className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
                <span className="text-ink-muted">
                  <strong className="font-semibold text-navy">Punctuality is tracked.</strong>{" "}
                  Join times feed a reliability score; a teacher no-show refunds you in full.
                </span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
                <span className="text-ink-muted">
                  <strong className="font-semibold text-navy">Safe room.</strong> Your camera
                  stays off, sessions are recorded with consent, report button always visible.
                </span>
              </li>
            </ul>

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Students rate every session on
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUALITY_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {tutor.ratingAverage.toFixed(1)} average across {tutor.ratingCount} rated sessions
              {myRated.length > 0
                ? ` · you rated ${myRated.length} session${myRated.length > 1 ? "s" : ""} with this teacher`
                : ""}
              .
            </p>
          </section>
        </div>

        {/* Slots */}
        <section className="soft-card h-fit rounded-[1.75rem] p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
            <CalendarClock className="h-5 w-5 text-brand-500" /> Available slots
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            30 minutes each. Pick one, or choose on the next screen.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {ready
              ? slots.map((slot) => {
                  const active = slotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      aria-pressed={active}
                      onClick={() => setSlotId(active ? null : slot.id)}
                      className={`rounded-2xl px-3 py-3 text-left transition ${
                        active
                          ? "bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_14px_28px_-14px_rgba(0,102,255,.9)]"
                          : "bg-surface text-navy ring-1 ring-brand-100 hover:ring-brand-300"
                      }`}
                    >
                      <span className="block text-[11px] font-medium opacity-75">
                        {dayLabel(slot.startAt)}
                      </span>
                      <span className="block font-heading text-base font-bold">
                        {slotLabel(slot.startAt)}
                      </span>
                    </button>
                  );
                })
              : Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-[62px] animate-pulse rounded-2xl bg-brand-50" />
                ))}
          </div>

          <div className="mt-5 hidden lg:block">
            <Link href={bookHref} className="btn-primary w-full px-6 py-3.5 text-sm">
              Book · {taka(quote.total)} first session
            </Link>
            <p className="mt-2.5 text-center text-xs text-ink-muted">
              Full money-back if the session does not help.
            </p>
          </div>
        </section>
      </div>

      {/* Sticky mobile price + book bar */}
      <div
        className="fixed inset-x-4 bottom-24 z-40 lg:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="glass-card flex items-center gap-3 rounded-full py-2 pl-5 pr-2">
          <p className="min-w-0 flex-1">
            <span className="block font-heading text-lg font-bold leading-none text-navy">
              {taka(quote.total)}{" "}
              <span className="text-xs font-medium text-ink-muted line-through">
                {taka(quote.listPrice)}
              </span>
            </span>
            <span className="block text-[11px] text-ink-muted">first session · money-back</span>
          </p>
          <Link href={bookHref} className="btn-primary shrink-0 px-6 py-3 text-sm">
            Book now
          </Link>
        </div>
      </div>
    </div>
  );
}
