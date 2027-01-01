"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { useApp } from "@/components/AppStore";
import { tutorById } from "@/lib/domain/teachers";
import { ROUTES } from "@/lib/site";

const TAGS = ["Explained clearly", "Patient", "Went too fast", "Seemed unprepared", "Good value"];

export default function RateSessionPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const router = useRouter();
  const { ready, sessionById, reviewSession } = useApp();

  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  const session = ready ? sessionById(bookingId) : undefined;

  if (done) {
    return (
      <ScreenShell eyebrow="Thank you" title="Rating sent" subtitle="It helps the next student.">
        <Link
          href={ROUTES.sessions}
          className="inline-flex rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to sessions
        </Link>
      </ScreenShell>
    );
  }

  if (!ready) {
    return (
      <ScreenShell title="Rate your session" subtitle="Loading...">
        <span />
      </ScreenShell>
    );
  }

  if (!session) {
    return (
      <ScreenShell title="Session not found" subtitle="This booking is not in your account.">
        <Link href={ROUTES.sessions} className="text-sm font-medium text-brand-700">
          Back to sessions
        </Link>
      </ScreenShell>
    );
  }

  const tutor = tutorById(session.teacherId);

  function submit() {
    if (rating === 0) return;
    reviewSession(session!.id, { rating, tags, comment });
    setDone(true);
  }

  return (
    <ScreenShell
      eyebrow="One quick thing"
      title="How was the session?"
      subtitle={`${tutor?.name ?? "Tutor"} · ${session.topic}. Taps only. A comment is optional.`}
    >
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value} star`}
            aria-pressed={rating === value}
          >
            <Star
              className={`h-9 w-9 transition-colors ${
                value <= rating ? "fill-warning text-warning" : "text-brand-300"
              }`}
            />
          </button>
        ))}
      </div>

      <section className="mt-6">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          What was true?
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {TAGS.map((tag) => {
            const active = tags.includes(tag);
            return (
              <li key={tag}>
                <button
                  type="button"
                  onClick={() =>
                    setTags((prev) => (active ? prev.filter((item) => item !== tag) : [...prev, tag]))
                  }
                  className={`rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-brand-100 bg-white text-ink-muted hover:border-brand-300"
                  }`}
                >
                  {tag}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
        placeholder="Anything you want to add? (optional)"
        className="mt-5 w-full rounded-2xl border border-brand-100 bg-white p-3 text-sm text-navy outline-none focus:border-brand-500"
      />

      <button
        type="button"
        onClick={submit}
        disabled={rating === 0}
        className="mt-4 w-full rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send rating
      </button>

      <button
        type="button"
        onClick={() => router.push(ROUTES.sessions)}
        className="mt-2 w-full text-center text-xs text-ink-muted"
      >
        Skip
      </button>
    </ScreenShell>
  );
}
