"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { useApp } from "@/components/AppStore";
import { tutorById } from "@/lib/domain/teachers";
import { slotsFor } from "@/lib/domain/slots";
import { quoteSession } from "@/lib/domain/pricing";
import { dayLabel, slotLabel, taka } from "@/lib/format";
import { ROUTES } from "@/lib/site";

export default function BookPage() {
  const { teacherId } = useParams<{ teacherId: string }>();
  const router = useRouter();
  const { ready, balance, bookSession } = useApp();

  const tutor = tutorById(teacherId);
  const slots = useMemo(() => slotsFor(teacherId, 4), [teacherId]);
  const quote = quoteSession(true);

  const [topic, setTopic] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!tutor) {
    return (
      <ScreenShell title="Tutor not found" subtitle="This profile is not in the beta catalog.">
        <Link href={ROUTES.studentHome} className="text-sm font-medium text-brand-700">
          Back to search
        </Link>
      </ScreenShell>
    );
  }

  const lowBalance = ready && balance < quote.total;
  const canPay = ready && Boolean(topic) && Boolean(slot) && !lowBalance;

  function pay() {
    if (!topic || !slot) {
      setError("Pick a topic and a time first.");
      return;
    }

    const created = bookSession({
      teacherId: tutor!.id,
      teacherName: tutor!.name,
      topic,
      scheduledAt: slot,
      paid: quote.total,
      teacherPayout: quote.teacherPayout,
    });

    if (!created) {
      setError("Not enough balance. Add money in the wallet.");
      return;
    }

    router.push(ROUTES.sessions);
  }

  return (
    <ScreenShell
      eyebrow="Booking"
      title="Confirm your session"
      subtitle={`${tutor.name} · ${tutor.expertise}`}
    >
      <Link
        href={ROUTES.teacherProfile(tutor.id)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Profile
      </Link>

      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Topic
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {tutor.topics.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => setTopic(item)}
                className={`rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  item === topic
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-brand-100 bg-white text-ink-muted hover:border-brand-300 hover:text-navy"
                }`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Start time
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {slots.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSlot(item.startAt)}
                className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  item.startAt === slot
                    ? "border-brand-500 bg-brand-50"
                    : "border-brand-100 bg-white hover:border-brand-300"
                }`}
              >
                <span className="block text-xs text-ink-muted">{dayLabel(item.startAt)}</span>
                <span className="flex items-center gap-1 text-sm font-semibold text-navy">
                  <Clock className="h-3.5 w-3.5" /> {slotLabel(item.startAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl border border-brand-100 bg-white p-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Price breakdown
        </h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Session price (30 min)</dt>
            <dd className="font-medium text-navy">{taka(quote.listPrice)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">First-session offer</dt>
            <dd className="font-medium text-success">-{taka(quote.discount)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-brand-100 pt-2">
            <dt className="text-navy">You pay from wallet</dt>
            <dd className="font-semibold text-navy">{taka(quote.total)}</dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-ink-muted">
          Wallet balance: {ready ? taka(balance) : "..."}
        </p>

        <button
          type="button"
          onClick={pay}
          disabled={!canPay}
          className="mt-3 w-full rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {lowBalance ? "Not enough balance" : `Pay ${taka(quote.total)} from wallet`}
        </button>

        {lowBalance ? (
          <Link
            href={ROUTES.wallet}
            className="mt-2 block text-center text-xs font-medium text-brand-700"
          >
            Add money to your wallet
          </Link>
        ) : null}

        {error ? <p className="mt-2 text-center text-xs text-danger">{error}</p> : null}

        <p className="mt-2 text-center text-[11px] text-ink-muted">
          Not satisfied? Full refund, no questions.
        </p>
      </section>
    </ScreenShell>
  );
}
