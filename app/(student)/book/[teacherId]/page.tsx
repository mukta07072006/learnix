"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useApp } from "@/components/AppStore";
import {
  Avatar,
  EmptyState,
  Eyebrow,
  PrimaryLink,
  Rating,
  VerifiedName,
} from "@/components/design/ui";
import { subjectById } from "@/lib/domain/catalog";
import { PRICING, quoteSession } from "@/lib/domain/pricing";
import { slotsFor } from "@/lib/domain/slots";
import { tutorById } from "@/lib/domain/teachers";
import type { SubjectId } from "@/lib/domain/types";
import { dayLabel, slotLabel, taka, whenLabel } from "@/lib/format";
import { ROUTES } from "@/lib/site";

/**
 * Booking confirm (Blueprint 11.5): topic chips, slot picker, full price
 * breakdown with the platform fee shown separately, cancellation policy,
 * recording consent, and the refund line directly under the pay button.
 */
export default function BookPage() {
  return (
    <Suspense fallback={<div className="soft-card h-64 animate-pulse rounded-[1.75rem]" />}>
      <BookFlow />
    </Suspense>
  );
}

function BookFlow() {
  const { teacherId } = useParams<{ teacherId: string }>();
  const router = useRouter();
  const { ready, balance, sessions, bookSession } = useApp();
  const tutor = tutorById(teacherId);

  const searchParams = useSearchParams();
  const [subjectId, setSubjectId] = useState<SubjectId | null>(null);
  // undefined = untouched, fall back to the profile pre-fill; null = cleared.
  const [topicChoice, setTopicChoice] = useState<string | null | undefined>(undefined);
  const [slotChoice, setSlotChoice] = useState<string | null | undefined>(undefined);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const slots = useMemo(() => (tutor && ready ? slotsFor(tutor.id, 6) : []), [tutor, ready]);


  const queryTopic = searchParams.get("topic");
  const topic =
    topicChoice !== undefined
      ? topicChoice
      : queryTopic && tutor?.topics.includes(queryTopic)
        ? queryTopic
        : null;
  const setTopic = setTopicChoice;
  const querySlot = searchParams.get("slot");
  const slotId =
    slotChoice !== undefined
      ? slotChoice
      : slots.some((item) => item.id === querySlot)
        ? querySlot
        : (slots[0]?.id ?? null);
  const setSlotId = setSlotChoice;

  if (!tutor) {
    return (
      <EmptyState
        title="Teacher not found"
        body="This teacher may have gone inactive. Browse who is available now instead."
        action={<PrimaryLink href={ROUTES.studentHome}>Find a teacher</PrimaryLink>}
      />
    );
  }

  const activeSubject = subjectId ?? tutor.subjects[0];
  const isFirstWithTeacher = !sessions.some(
    (s) =>
      s.teacherId === tutor.id &&
      s.status !== "cancelled" &&
      s.status !== "expired" &&
      s.status !== "no_show"
  );
  const quote = quoteSession(isFirstWithTeacher);
  const slot = slots.find((s) => s.id === slotId) ?? null;
  const lowBalance = ready && balance < quote.total;
  const canPay = ready && Boolean(topic) && Boolean(slot) && consent && !lowBalance && !paying;

  function pay() {
    if (!topic || !slot || !tutor) return;
    setPaying(true);
    setError(null);
    const booked = bookSession({
      teacherId: tutor.id,
      teacherName: tutor.name,
      topic: `${subjectById(activeSubject)?.name ?? activeSubject} · ${topic}`,
      scheduledAt: slot.startAt,
      paid: quote.total,
      teacherPayout: quote.teacherPayout,
    });
    if (!booked) {
      setPaying(false);
      setError("Payment did not go through. Check your wallet balance and try again.");
      return;
    }
    router.push(ROUTES.sessions);
  }

  return (
    <div className="rise-in mx-auto max-w-3xl">
      <Link
        href={ROUTES.teacherProfile(tutor.id)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to profile
      </Link>

      <div className="mt-4 text-center">
        <Eyebrow>Booking confirm</Eyebrow>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          One session. <span className="text-brand-500">One topic solved.</span>
        </h1>
      </div>

      {/* Teacher summary */}
      <section className="soft-card mt-8 flex flex-wrap items-center gap-4 rounded-[1.75rem] p-5">
        <Avatar name={tutor.name} size="lg" />
        <div className="min-w-0 flex-1">
          <VerifiedName name={tutor.name} className="font-heading text-lg font-bold text-navy" />
          <p className="text-sm text-ink-muted">{tutor.expertise}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <Rating value={tutor.ratingAverage} count={tutor.ratingCount} />
            {isFirstWithTeacher ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
                <BadgeCheck className="h-3.5 w-3.5" /> First session · 50% off
              </span>
            ) : null}
          </div>
        </div>
        <p className="text-right">
          <span className="block font-heading text-2xl font-bold text-navy">{taka(quote.total)}</span>
          {quote.discount > 0 ? (
            <span className="block text-xs text-ink-muted line-through">{taka(quote.listPrice)}</span>
          ) : null}
          <span className="block text-[11px] text-ink-muted">{PRICING.sessionMinutes} minutes</span>
        </p>
      </section>

      {/* Subject + topic */}
      <section className="soft-card mt-4 rounded-[1.75rem] p-5 sm:p-6">
        <h2 className="font-heading text-base font-bold text-navy">1 · What is stuck?</h2>
        {tutor.subjects.length > 1 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {tutor.subjects.map((id) => (
              <button
                key={id}
                aria-pressed={activeSubject === id}
                onClick={() => setSubjectId(id)}
                className="chip"
                data-active={activeSubject === id}
              >
                {subjectById(id)?.name ?? id}
              </button>
            ))}
          </div>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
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
        {!topic ? (
          <p className="mt-3 text-xs font-medium text-warning">Tap the exact topic to continue.</p>
        ) : null}
      </section>

      {/* Slot */}
      <section className="soft-card mt-4 rounded-[1.75rem] p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-heading text-base font-bold text-navy">
          <CalendarClock className="h-5 w-5 text-brand-500" /> 2 · Pick a time
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ready
            ? slots.map((item) => {
                const active = slotId === item.id;
                return (
                  <button
                    key={item.id}
                    aria-pressed={active}
                    onClick={() => setSlotId(item.id)}
                    className={`rounded-2xl px-3 py-3 text-left transition ${
                      active
                        ? "bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_14px_28px_-14px_rgba(0,102,255,.9)]"
                        : "bg-surface text-navy ring-1 ring-brand-100 hover:ring-brand-300"
                    }`}
                  >
                    <span className="block text-[11px] font-medium opacity-75">
                      {dayLabel(item.startAt)}
                    </span>
                    <span className="block font-heading text-base font-bold">
                      {slotLabel(item.startAt)}
                    </span>
                  </button>
                );
              })
            : Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[62px] animate-pulse rounded-2xl bg-brand-50" />
              ))}
        </div>
        {slot ? (
          <p className="mt-3 text-xs text-ink-muted">
            Session: <strong className="font-semibold text-navy">{whenLabel(slot.startAt)}</strong>{" "}
            · {PRICING.sessionMinutes} minutes · room opens 10 minutes early.
          </p>
        ) : null}
      </section>

      {/* Price breakdown + pay */}
      <section className="soft-card mt-4 rounded-[1.75rem] p-5 sm:p-6">
        <h2 className="font-heading text-base font-bold text-navy">3 · Price, in the open</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
            <dt className="text-ink-muted">Session price ({PRICING.sessionMinutes} min)</dt>
            <dd className="font-medium text-navy">{taka(quote.listPrice)}</dd>
          </div>
          {quote.discount > 0 ? (
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <dt className="text-ink-muted">First-session discount (50%)</dt>
              <dd className="font-medium text-success">−{taka(quote.discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
            <dt className="text-ink-muted">Platform fee (included)</dt>
            <dd className="font-medium text-navy">{taka(quote.commission)}</dd>
          </div>
          <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
            <dt className="text-ink-muted">Teacher receives</dt>
            <dd className="font-medium text-navy">{taka(quote.teacherPayout)}</dd>
          </div>
          <div className="flex justify-between rounded-2xl bg-brand-50 px-4 py-3.5">
            <dt className="font-semibold text-navy">You pay from wallet</dt>
            <dd className="font-heading text-lg font-bold text-brand-700">{taka(quote.total)}</dd>
          </div>
        </dl>

        <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
          <Wallet className="h-4 w-4 text-brand-500" />
          Wallet balance:{" "}
          <strong className="font-semibold text-navy">{ready ? taka(balance) : "…"}</strong>
          {lowBalance ? (
            <span className="font-medium text-danger">
              — short by {taka(quote.total - balance)}
            </span>
          ) : null}
        </p>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-surface px-4 py-3.5 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#0b6bff]"
          />
          <span>
            I agree to the session being <strong className="font-semibold text-navy">recorded</strong>{" "}
            for safety and dispute review. My camera stays off; only the teacher sees the recording
            review if I report a problem.
          </span>
        </label>

        <p className="mt-4 text-xs leading-relaxed text-ink-muted">
          <strong className="font-semibold text-navy">Cancellation:</strong> free cancel with a
          full refund until the room opens (10 minutes before). If the teacher does not join, you
          are refunded in full. If you do not join while the teacher is waiting, there is no refund.
        </p>

        {lowBalance ? (
          <Link href={ROUTES.wallet} className="btn-primary mt-5 w-full px-6 py-4 text-sm">
            <Wallet className="h-4 w-4" /> Add money to your wallet
          </Link>
        ) : (
          <button
            type="button"
            disabled={!canPay}
            onClick={pay}
            className="btn-primary mt-5 w-full px-6 py-4 text-sm"
          >
            {paying
              ? "Booking…"
              : !topic
                ? "Pick a topic first"
                : !consent
                  ? "Agree to recording to continue"
                  : `Pay ${taka(quote.total)} from wallet`}
          </button>
        )}
        {/* Refund line directly under the pay button (Blueprint 11.5) */}
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-ink-muted">
          <ShieldCheck className="h-4 w-4 text-success" />
          Full money-back if the session does not help. No questions, back to your wallet.
        </p>
        {error ? (
          <p role="alert" className="mt-3 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        ) : null}
      </section>
    </div>
  );
}
