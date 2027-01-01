import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { DemoTutor } from "@/lib/domain/teachers";
import { subjectById } from "@/lib/domain/catalog";
import { quoteSession } from "@/lib/domain/pricing";
import { taka } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import { AvailabilityDot, Avatar, Rating, VerifiedName } from "./ui";

/**
 * Teacher card (Blueprint 11.5): photo, verified badge, subject tags,
 * rating + count, price per session, availability dot — price and
 * verification visible before any commitment.
 */
export function TeacherCard({ tutor, topic }: { tutor: DemoTutor; topic?: string | null }) {
  const quote = quoteSession(true);
  return (
    <article className="soft-card group rounded-[1.75rem] p-5 transition duration-200 hover:-translate-y-1 hover:shadow-[0_28px_52px_-28px_rgba(0,71,199,.45)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={tutor.name} />
          <div>
            <VerifiedName name={tutor.name} className="font-heading text-base font-bold text-navy" />
            <p className="text-xs text-ink-muted">{tutor.expertise}</p>
          </div>
        </div>
        <AvailabilityDot available={tutor.availableNow} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {tutor.subjects.map((id) => (
          <span key={id} className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
            {subjectById(id)?.name ?? id}
          </span>
        ))}
        {topic && tutor.topics.includes(topic) ? (
          <span className="rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
            Teaches {topic}
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-brand-50 pt-4">
        <Rating value={tutor.ratingAverage} count={tutor.ratingCount} />
        <p className="text-sm text-navy">
          <span className="font-heading text-lg font-bold">{taka(quote.total)}</span>{" "}
          <span className="text-xs text-ink-muted line-through">{taka(quote.listPrice)}</span>
          <span className="block text-right text-[11px] text-ink-muted">first session · 30 min</span>
        </p>
      </div>

      <Link
        href={ROUTES.teacherProfile(tutor.id)}
        className="btn-primary mt-4 w-full px-5 py-3 text-sm"
      >
        View profile
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
