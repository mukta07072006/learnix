"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, ShieldCheck, Video, Wallet } from "lucide-react";
import { useApp } from "@/components/AppStore";
import { TeacherCard } from "@/components/design/TeacherCard";
import { EmptyState, Eyebrow, VerifiedName } from "@/components/design/ui";
import { SUBJECTS } from "@/lib/domain/catalog";
import { quoteSession } from "@/lib/domain/pricing";
import { countdown, joinOpensAt, joinPhase } from "@/lib/domain/sessionRules";
import { tutorById, tutorsForSubject } from "@/lib/domain/teachers";
import type { SubjectId } from "@/lib/domain/types";
import { taka, whenLabel } from "@/lib/format";
import { ROUTES } from "@/lib/site";

/**
 * Student home = the stuck moment first (Blueprint 11.5), not a stats
 * dashboard: pick subject, tap the exact topic, see available-now verified
 * teachers with the price already visible. Wallet + upcoming session ride
 * along as small strips.
 */
export default function StudentHomePage() {
  const { ready, now, balance, sessions } = useApp();
  const [subjectId, setSubjectId] = useState<SubjectId>("hsc-physics");
  const [topic, setTopic] = useState<string | null>(null);

  const subject = SUBJECTS.find((item) => item.id === subjectId) ?? SUBJECTS[0];
  const quote = quoteSession(true);

  const tutors = useMemo(() => {
    return [...tutorsForSubject(subjectId)].sort((a, b) => {
      const topicScore = (t: typeof a) => (topic && t.topics.includes(topic) ? 1 : 0);
      return (
        Number(b.availableNow) - Number(a.availableNow) ||
        topicScore(b) - topicScore(a) ||
        b.ratingAverage - a.ratingAverage
      );
    });
  }, [subjectId, topic]);

  const upcoming = useMemo(
    () =>
      sessions
        .filter((s) => s.status === "booked" || s.status === "in_progress")
        .sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt))[0],
    [sessions]
  );
  const upcomingTutor = upcoming ? tutorById(upcoming.teacherId) : undefined;
  const upcomingPhase = upcoming
    ? joinPhase(upcoming.scheduledAt, now, upcoming.durationMinutes)
    : null;

  return (
    <div className="rise-in">
      {/* Stuck-flow hero */}
      <section className="blue-panel relative overflow-hidden rounded-[2rem] px-5 py-8 text-white sm:px-8 sm:py-10">
        <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Eyebrow light>Stuck right now?</Eyebrow>
              <h1 className="mt-3 max-w-lg font-heading text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
                Pick the topic.
                <br />
                Get a verified teacher.
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
                One topic, 30 minutes, {taka(quote.total)} first session
                <span className="text-white/60 line-through"> {taka(quote.listPrice)}</span>.
                Price shown before you pay, always.
              </p>
            </div>
            <Link
              href={ROUTES.wallet}
              className="glass-card flex items-center gap-3 rounded-3xl px-4 py-3 text-navy"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Wallet className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-[11px] font-medium text-ink-muted">Wallet</span>
                <span className="block font-heading text-lg font-bold leading-none">
                  {ready ? taka(balance) : "…"}
                </span>
              </span>
            </Link>
          </div>

          {/* Subject segmented pills */}
          <div
            role="tablist"
            aria-label="Subject"
            className="mt-7 flex gap-1 rounded-full bg-white/20 p-1.5 ring-1 ring-white/35 backdrop-blur"
          >
            {SUBJECTS.map((item) => {
              const active = item.id === subjectId;
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSubjectId(item.id);
                    setTopic(null);
                  }}
                  className={`flex-1 rounded-full px-2 py-2.5 text-[13px] font-semibold transition sm:text-sm ${
                    active ? "bg-white text-brand-700 shadow" : "text-white hover:bg-white/15"
                  }`}
                >
                  {item.name.replace("HSC ", "")}
                </button>
              );
            })}
          </div>

          {/* Topic chips: tap, don't type */}
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-white/75">
            {subject.name} · what is stuck?
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {subject.topics.map((item) => {
              const active = topic === item;
              return (
                <button
                  key={item}
                  aria-pressed={active}
                  onClick={() => setTopic(active ? null : item)}
                  className={`rounded-full px-3.5 py-2 text-[13px] font-medium ring-1 transition ${
                    active
                      ? "bg-white text-brand-700 ring-white"
                      : "bg-white/15 text-white ring-white/30 backdrop-blur hover:bg-white/25"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming session strip */}
      {ready && upcoming ? (
        <Link
          href={
            upcomingPhase === "open" || upcoming.status === "in_progress"
              ? ROUTES.session(upcoming.id)
              : ROUTES.sessions
          }
          className="soft-card mt-4 flex flex-wrap items-center gap-3 rounded-[1.75rem] px-5 py-4 transition hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-success/10 text-success">
            <Video className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-navy">
              {upcoming.topic}
              {upcomingTutor ? (
                <>
                  {" · "}
                  <VerifiedName name={upcomingTutor.name} />
                </>
              ) : null}
            </span>
            <span className="block text-xs text-ink-muted">
              {whenLabel(upcoming.scheduledAt)} · {upcoming.durationMinutes} min
            </span>
          </span>
          <span className="rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
            {upcoming.status === "in_progress"
              ? "Live now — rejoin"
              : upcomingPhase === "open"
                ? "Room open — join"
                : `Opens in ${countdown(joinOpensAt(upcoming.scheduledAt) - now)}`}
          </span>
        </Link>
      ) : null}

      {/* Teachers, available-now first */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>{topic ? `${subject.name} · ${topic}` : subject.name}</Eyebrow>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Teachers <span className="text-brand-500">available now</span> first
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-brand-500" />
            NID-verified · money-back first session
          </p>
        </div>

        {tutors.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {tutors.map((tutor) => (
              <TeacherCard key={tutor.id} tutor={tutor} topic={topic} />
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No teachers for this subject yet"
              body="We are onboarding verified teachers subject by subject. Try another subject, or check back before your exam."
            />
          </div>
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-ink-muted">
          <CalendarClock className="h-4 w-4 text-brand-500" />
          No monthly contract. Book one session, only when you are stuck.
        </p>
      </section>
    </div>
  );
}
