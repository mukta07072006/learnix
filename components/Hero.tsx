import Link from "next/link";
import { Search } from "lucide-react";
import { Avatar, Rating, VerifiedName } from "@/components/design/ui";
import { TUTORS } from "@/lib/domain/teachers";
import { ROUTES } from "@/lib/site";

/**
 * Landing hero, deslopped: left-aligned argument on a plain blue panel,
 * one product card showing the actual flow (teacher, price, guarantee)
 * as stacked rows. No grid texture, eyebrow pill, icon badge, glass
 * layers or staggered fade-up. Blue identity kept, template removed.
 */
export default function Hero() {
  const tutor = TUTORS[0];

  return (
    <section className="px-3 pt-[4.5rem] sm:px-5 sm:pt-20">
      <div className="blue-panel mx-auto max-w-6xl rounded-3xl px-5 py-10 sm:px-10 sm:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-sm font-semibold text-white/85">
              HSC Physics, Chemistry and Math. Beta in Chattogram.
            </p>
            <h1 className="mt-3 max-w-xl font-heading text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
              Stuck on a topic? Get a verified teacher in minutes.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-white/85">
              One topic, one 30-minute live session, one clear price. No
              monthly tuition contract and no waiting for next week.
            </p>
            <p className="font-bangla mt-2 text-sm font-medium text-white/90" lang="bn">
              আটকে গেছো? একজন যাচাইকৃত শিক্ষক এখনই বুঝিয়ে দেবেন।
            </p>

            <Link
              href={ROUTES.studentHome}
              className="mt-7 flex max-w-lg items-center gap-3 rounded-2xl bg-white p-2 pl-4 text-left shadow-[0_18px_36px_-20px_rgba(10,31,61,.55)] transition-colors hover:bg-brand-50"
            >
              <Search aria-hidden className="h-4 w-4 shrink-0 text-ink-muted" />
              <span className="min-w-0 flex-1 truncate text-sm text-ink-muted">
                Try &ldquo;Vectors&rdquo; or &ldquo;Mole concept&rdquo;
              </span>
              <span className="shrink-0 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white">
                Find a teacher
              </span>
            </Link>
            <p className="mt-3 text-sm font-medium text-white/85">
              First session ৳87 instead of ৳175. Full money back if it does
              not help.
            </p>
          </div>

          {/* The product itself: one card, factual rows */}
          <article className="rounded-2xl bg-white p-5 shadow-[0_24px_48px_-24px_rgba(10,31,61,.5)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={tutor.name} />
                <div>
                  <VerifiedName
                    name={tutor.name}
                    className="font-heading text-base font-bold text-navy"
                  />
                  <p className="text-xs text-ink-muted">{tutor.expertise}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                <span className="h-2 w-2 rounded-full bg-success" />
                Available now
              </span>
            </div>

            <dl className="mt-5 space-y-3 border-t border-brand-100 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Student rating</dt>
                <dd>
                  <Rating value={tutor.ratingAverage} count={tutor.ratingCount} />
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">First session, 30 minutes</dt>
                <dd className="font-heading text-lg font-bold text-navy">
                  ৳87{" "}
                  <span className="text-sm font-medium text-ink-muted line-through">
                    ৳175
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">If it does not help</dt>
                <dd className="font-semibold text-navy">Full refund</dd>
              </div>
            </dl>

            <Link
              href={ROUTES.teacherProfile(tutor.id)}
              className="mt-5 block rounded-xl bg-brand-600 px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              View this teacher
            </Link>
            <p className="mt-3 text-center text-xs text-ink-muted">
              Your camera stays off. The session is recorded only with your
              consent.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
