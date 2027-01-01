import Link from "next/link";
import { CalendarClock, Search, ShieldCheck, Video, Wallet, Zap } from "lucide-react";
import { AvailabilityDot, Avatar, Eyebrow, Rating, VerifiedName } from "@/components/design/ui";
import { TUTORS } from "@/lib/domain/teachers";
import { ROUTES } from "@/lib/site";

/**
 * Blue-glass hero in the reference style, product-led: the floating cards are
 * Learnix's own flow (teacher available -> price -> live session) using real
 * tutor data, not copied payment imagery or invented numbers.
 * No canvas/WebGL: students are on patchy data. CSS rise-in only.
 */
export default function Hero() {
  const tutor = TUTORS[0];

  return (
    <section className="px-3 pt-24 sm:px-5 sm:pt-32">
      <div className="blue-panel relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-5 pb-10 pt-12 text-center sm:rounded-[2.5rem] sm:px-10 sm:pt-16">
        <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-[3rem] bg-white/10 blur-sm"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 bottom-10 h-56 w-56 rounded-[3rem] bg-white/10 blur-sm"
        />

        <div className="relative">
          <div className="rise-in">
            <Eyebrow light>Verified teachers · HSC first · Chattogram</Eyebrow>
          </div>

          <h1
            className="rise-in mx-auto mt-5 max-w-3xl font-heading text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Stuck on a topic? Get a{" "}
            <span className="mx-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 align-middle ring-1 ring-white/50 sm:h-12 sm:w-12">
              <Zap className="h-5 w-5 fill-white text-white" strokeWidth={0} />
            </span>{" "}
            verified teacher in minutes
          </h1>

          <p
            className="rise-in mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base"
            style={{ animationDelay: "160ms" }}
          >
            One topic, one short live session, one clear price. No monthly
            tuition contract, no waiting for next week.
          </p>
          <p
            className="rise-in font-bangla mx-auto mt-2 text-sm font-medium text-white/90"
            style={{ animationDelay: "200ms" }}
            lang="bn"
          >
            আটকে গেছো? একজন যাচাইকৃত শিক্ষক এখনই বুঝিয়ে দেবেন।
          </p>

          <div
            className="rise-in mx-auto mt-7 flex max-w-lg items-center gap-2 rounded-full bg-white/25 p-1.5 ring-1 ring-white/40 backdrop-blur"
            style={{ animationDelay: "240ms" }}
          >
            <Search aria-hidden className="ml-3 h-4 w-4 shrink-0 text-white/80" />
            <span className="min-w-0 flex-1 truncate text-left text-sm text-white/85">
              Physics · Vectors, Chemistry · Mole concept…
            </span>
            <Link
              href={ROUTES.studentHome}
              className="shrink-0 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-black"
            >
              Find a teacher
            </Link>
          </div>
          <p className="mt-3 text-xs font-medium text-white/80">
            First session ৳87 instead of ৳175 · Full money-back if it does not help
          </p>

          {/* Floating product cards: teacher -> price -> live session */}
          <div
            className="rise-in mx-auto mt-10 grid max-w-4xl items-end gap-3 text-left sm:grid-cols-3"
            style={{ animationDelay: "320ms" }}
          >
            <article className="glass-card rounded-[1.75rem] p-4 sm:translate-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Avatar name={tutor.name} size="sm" />
                  <div>
                    <VerifiedName
                      name={tutor.name}
                      className="font-heading text-sm font-bold text-navy"
                    />
                    <p className="text-[11px] text-ink-muted">{tutor.expertise}</p>
                  </div>
                </div>
                <AvailabilityDot available={tutor.availableNow} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Rating value={tutor.ratingAverage} count={tutor.ratingCount} />
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                  HSC Physics
                </span>
              </div>
            </article>

            <article className="glass-card rounded-[1.75rem] p-5">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
                <Wallet className="h-4 w-4 text-brand-500" /> Session price
              </p>
              <p className="mt-2 font-heading text-3xl font-bold text-navy">
                ৳87{" "}
                <span className="text-sm font-medium text-ink-muted line-through">৳175</span>
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                First session · 30 minutes · price shown before you pay
              </p>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">
                <span>Money-back guarantee</span>
                <ShieldCheck className="h-4 w-4" />
              </div>
            </article>

            <article className="glass-card rounded-[1.75rem] p-4 sm:translate-y-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-navy">
                <Video className="h-4 w-4 text-brand-500" /> Live session
              </p>
              <p className="mt-3 font-heading text-base font-bold text-navy">
                Vectors, solved live
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                <CalendarClock className="h-3.5 w-3.5" /> Teacher joins on time, or full refund
              </p>
              <p className="mt-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-3 py-2 text-center text-xs font-semibold text-white">
                Join room
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
