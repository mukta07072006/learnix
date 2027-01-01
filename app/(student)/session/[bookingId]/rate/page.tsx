"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Star } from "lucide-react";
import { useApp } from "@/components/AppStore";
import {
  Avatar,
  EmptyState,
  Eyebrow,
  PrimaryLink,
  VerifiedName,
} from "@/components/design/ui";
import { tutorById } from "@/lib/domain/teachers";
import { ROUTES } from "@/lib/site";

const TAGS = [
  "Explained clearly",
  "Patient",
  "Good value",
  "Went too fast",
  "Seemed unprepared",
];

const STAR_LABEL = ["", "Did not help", "A little", "Okay", "Really helped", "Excellent"];

/**
 * Post-session rating: stars + tap tags + optional comment (Blueprint 6.1).
 * Typing is optional; the whole screen works with taps.
 */
export default function RatePage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const router = useRouter();
  const { ready, sessionById, reviewSession } = useApp();
  const session = sessionById(bookingId);
  const tutor = session ? tutorById(session.teacherId) : undefined;

  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  if (ready && !session) {
    return (
      <EmptyState
        title="Session not found"
        body="This session may have been removed. Your other sessions are safe."
        action={<PrimaryLink href={ROUTES.sessions}>View sessions</PrimaryLink>}
      />
    );
  }

  if (done || (session?.reviewed && rating === 0)) {
    return (
      <div className="rise-in mx-auto max-w-md text-center">
        <section className="soft-card rounded-[2rem] px-6 py-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-navy">Thanks for rating</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Your rating keeps teacher quality high and helps the next stuck student choose well.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <PrimaryLink href={ROUTES.studentHome}>Book another session</PrimaryLink>
            <Link href={ROUTES.sessions} className="btn-ghost px-6 py-3 text-sm">
              My sessions
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const shown = hovered || rating;

  return (
    <div className="rise-in mx-auto max-w-xl">
      <div className="text-center">
        <Eyebrow>Session complete</Eyebrow>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Did it <span className="text-brand-500">click?</span>
        </h1>
        {session ? (
          <p className="mt-2 text-sm text-ink-muted">
            {session.topic}
            {tutor ? (
              <>
                {" · with "}
                <VerifiedName name={tutor.name} />
              </>
            ) : null}
          </p>
        ) : null}
      </div>

      <section className="soft-card mt-8 rounded-[2rem] px-6 py-8 text-center">
        {tutor ? (
          <div className="flex justify-center">
            <Avatar name={tutor.name} size="lg" />
          </div>
        ) : null}

        <div
          className="mt-6 flex justify-center gap-1.5"
          role="radiogroup"
          aria-label="Star rating"
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value > 1 ? "s" : ""}`}
              onClick={() => setRating(value)}
              onMouseEnter={() => setHovered(value)}
              className="rounded-full p-1.5 transition hover:scale-110"
            >
              <Star
                className={`h-10 w-10 transition ${
                  value <= shown
                    ? "fill-amber-400 text-amber-400"
                    : "fill-brand-50 text-brand-100"
                }`}
              />
            </button>
          ))}
        </div>
        <p className="mt-2 h-5 text-sm font-semibold text-navy" aria-live="polite">
          {shown ? STAR_LABEL[shown] : "Tap a star"}
        </p>

        <h2 className="mt-7 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
          What stood out? (tap any)
        </h2>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {TAGS.map((tag) => {
            const active = tags.includes(tag);
            return (
              <button
                key={tag}
                aria-pressed={active}
                onClick={() =>
                  setTags((prev) =>
                    active ? prev.filter((item) => item !== tag) : [...prev, tag]
                  )
                }
                className="chip"
                data-active={active}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <label className="mt-7 block text-left text-xs font-medium text-navy">
          Anything to add? <span className="font-normal text-ink-muted">(optional)</span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value.slice(0, 500))}
            rows={3}
            placeholder="The part that finally made sense was…"
            className="field mt-1.5 resize-none"
          />
        </label>

        <button
          type="button"
          disabled={rating === 0 || !session}
          onClick={() => {
            if (!session) return;
            reviewSession(session.id, { rating, tags, comment: comment.trim() });
            setDone(true);
          }}
          className="btn-primary mt-6 w-full px-6 py-4 text-sm"
        >
          {rating === 0 ? "Pick a star rating first" : "Send rating"}
        </button>
        <button
          type="button"
          onClick={() => router.push(ROUTES.sessions)}
          className="mt-3 text-sm font-medium text-ink-muted transition hover:text-brand-700"
        >
          Skip for now
        </button>
        <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
          Not satisfied? Report the session from your sessions list — first-session
          money-back applies, and we review the recording before judging the teacher.
        </p>
      </section>
    </div>
  );
}
