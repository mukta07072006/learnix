"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Star, BadgeCheck, ArrowLeft } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { tutorById } from "@/lib/domain/teachers";
import { subjectById } from "@/lib/domain/catalog";
import { quoteSession } from "@/lib/domain/pricing";
import { taka } from "@/lib/format";
import { ROUTES } from "@/lib/site";

export default function TeacherProfilePage() {
  const { teacherId } = useParams<{ teacherId: string }>();
  const tutor = tutorById(teacherId);
  const quote = quoteSession(true);

  if (!tutor) {
    return (
      <ScreenShell title="Tutor not found" subtitle="This profile is not in the beta catalog.">
        <Link href={ROUTES.studentHome} className="text-sm font-medium text-brand-700">
          Back to search
        </Link>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <Link
        href={ROUTES.studentHome}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Search
      </Link>

      <div className="rounded-2xl border border-brand-100 bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 font-heading text-lg font-semibold text-brand-700">
            {tutor.name
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </span>
          <div>
            <h1 className="flex items-center gap-1.5 font-heading text-xl font-bold text-navy">
              {tutor.name}
              <BadgeCheck className="h-4 w-4 fill-brand-500 text-white" />
            </h1>
            <p className="text-sm text-ink-muted">{tutor.expertise}</p>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-brand-100 pt-4 text-center">
          <div>
            <dt className="text-[11px] text-ink-muted">Rating</dt>
            <dd className="mt-0.5 flex items-center justify-center gap-1 text-sm font-semibold text-navy">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" />
              {tutor.ratingAverage}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-muted">Reviews</dt>
            <dd className="mt-0.5 text-sm font-semibold text-navy">{tutor.ratingCount}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-muted">Sessions</dt>
            <dd className="mt-0.5 text-sm font-semibold text-navy">{tutor.sessionsTaught}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-navy">{tutor.bio}</p>

      <section className="mt-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Subjects
        </h2>
        <p className="mt-2 flex flex-wrap gap-2">
          {tutor.subjects.map((id) => (
            <span
              key={id}
              className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
            >
              {subjectById(id)?.name ?? id}
            </span>
          ))}
        </p>
      </section>

      <section className="mt-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Teaches these topics
        </h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {tutor.topics.map((topic) => (
            <li
              key={topic}
              className="rounded-full border border-brand-100 bg-white px-3 py-1 text-xs text-ink-muted"
            >
              {topic}
            </li>
          ))}
        </ul>
      </section>

      <div className="sticky bottom-4 mt-6 rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_12px_32px_-20px_rgba(13,27,46,0.5)]">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-muted">30-minute session</span>
          <span className="font-semibold text-navy">
            {taka(quote.total)}{" "}
            <span className="ml-1 text-xs font-normal text-ink-muted line-through">
              {taka(quote.listPrice)}
            </span>
          </span>
        </div>
        <Link
          href={ROUTES.book(tutor.id)}
          className="mt-3 block rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 text-center text-sm font-semibold text-white"
        >
          Pick a time and book
        </Link>
      </div>
    </ScreenShell>
  );
}
