"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ClipboardCheck,
  FileLock2,
  ShieldCheck,
  Timer,
  Upload,
  Wallet,
} from "lucide-react";
import { Eyebrow, Logo, SectionHeading } from "@/components/design/ui";
import { SUBJECTS } from "@/lib/domain/catalog";
import { ROUTES } from "@/lib/site";

/**
 * Teach on Learnix, redesigned from zero.
 * Fairness contract: pay, commission, payout timing and the provisional cap
 * are shown BEFORE the form. Submission is an honest local preview until the
 * application API + private NID upload are connected — it never claims the
 * application was received.
 */

const TERMS = [
  {
    icon: Wallet,
    title: "৳133 per session",
    body: "A 30-minute session costs the student ৳175. You receive ৳133 of it, shown on your dashboard before you accept any slot.",
    featured: false,
  },
  {
    icon: ShieldCheck,
    title: "20% commission, published",
    body: "Commission is ৳35 of every ৳175. It never changes silently — any change comes with notice and a stated reason.",
    featured: true,
  },
  {
    icon: Timer,
    title: "Payout after a short buffer",
    body: "Earnings appear the moment a session completes. Real bKash payout releases after the dispute window, so refunds never claw back paid money.",
    featured: false,
  },
];

const STEPS = [
  { title: "Apply", body: "Subjects, credential line and NID. Two minutes, mostly tapping." },
  { title: "Subject check", body: "A short check on the topics you want to teach. No long exam." },
  { title: "Provisional start", body: "First 5 sessions are capped while we review quality together." },
  { title: "Full status", body: "Cap lifted, Top Rated badge unlocked, rank higher in search." },
];

function TopBar() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-5">
      <div className="glass-card mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2">
        <Link href={ROUTES.landing} aria-label="Learnix home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <span className="rounded-full bg-brand-50 px-4 py-2 font-semibold text-brand-700">Teach</span>
          <Link href={ROUTES.teacherDashboard} className="hidden rounded-full px-4 py-2 text-ink-muted transition hover:text-navy sm:block">
            Dashboard
          </Link>
          <Link href={ROUTES.studentHome} className="btn-primary px-5 py-2.5 text-sm">
            Find a teacher
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default function TutorApplyPage() {
  const [subjects, setSubjects] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableTopics = useMemo(
    () => SUBJECTS.filter((s) => subjects.includes(s.id)).flatMap((s) => s.topics),
    [subjects]
  );

  const toggle = (list: string[], setList: (next: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const toggleSubject = (id: string) => {
    setError(null);
    setSubmitted(false);
    const next = subjects.includes(id) ? subjects.filter((s) => s !== id) : [...subjects, id];
    setSubjects(next);
    const stillValid = new Set(
      SUBJECTS.filter((s) => next.includes(s.id)).flatMap((s) => s.topics)
    );
    setTopics((prev) => prev.filter((topic) => stillValid.has(topic)));
  };

  return (
    <div className="min-h-dvh bg-white pb-24">
      <TopBar />
      <main className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="rise-in">
          <SectionHeading
            eyebrow="Teach on Learnix"
            title="Teach the topic,"
            accent="earn fairly"
            sub="Verified teachers only. Read the terms first — they are the same terms you will see on your dashboard, every day."
          />
        </div>

        {/* Terms BEFORE the form */}
        <section aria-label="Teacher terms" className="mt-12 grid items-stretch gap-4 md:grid-cols-3">
          {TERMS.map((term) => (
            <article
              key={term.title}
              className={
                term.featured
                  ? "blue-panel relative overflow-hidden rounded-[1.75rem] p-6 text-white md:-translate-y-3"
                  : "soft-card rounded-[1.75rem] p-6"
              }
            >
              {term.featured ? (
                <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
              ) : null}
              <div className="relative">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${
                    term.featured ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  <term.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-heading text-xl font-bold">{term.title}</h2>
                <p className={`mt-2 text-sm leading-relaxed ${term.featured ? "text-white/85" : "text-ink-muted"}`}>
                  {term.body}
                </p>
              </div>
            </article>
          ))}
        </section>

        <p className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-[1.5rem] bg-brand-50 px-5 py-4 text-sm leading-relaxed text-navy">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
          <span>
            <strong className="font-semibold">Provisional first:</strong> new teachers are
            capped at 5 sessions while we review recordings and student tags together.
            It protects students, and it protects your rating while you learn the room.
          </span>
        </p>

        {/* How approval works */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="How approval works"
            title="Four steps to your"
            accent="first session"
          />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="soft-card rounded-[1.75rem] p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-brand-500 to-brand-700 font-heading text-sm font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-navy">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Application */}
        <section className="mt-16 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <form
            className="soft-card rounded-[2rem] p-5 sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              if (subjects.length === 0) {
                setError("Pick at least one subject you can teach.");
                return;
              }
              setError(null);
              setSubmitted(true);
            }}
          >
            <Eyebrow>Application</Eyebrow>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
              Tell us what you <span className="text-brand-500">teach best</span>
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-navy">
                Full name
                <input required placeholder="Your name" autoComplete="name" className="field mt-1.5" />
              </label>
              <label className="block text-xs font-semibold text-navy">
                Mobile number (OTP + bKash payout)
                <input
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+8801XXXXXXXXX"
                  pattern="\+8801[3-9][0-9]{8}"
                  title="Bangladesh mobile, e.g. +8801712345678"
                  className="field mt-1.5"
                />
              </label>
            </div>

            <fieldset className="mt-6">
              <legend className="text-xs font-semibold text-navy">Subjects you can teach</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SUBJECTS.map((subject) => {
                  const on = subjects.includes(subject.id);
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      aria-pressed={on}
                      data-active={on}
                      onClick={() => toggleSubject(subject.id)}
                      className="chip"
                    >
                      {subject.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {availableTopics.length > 0 ? (
              <fieldset className="mt-6">
                <legend className="text-xs font-semibold text-navy">
                  Topics you are confident teaching
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {availableTopics.map((topic) => {
                    const on = topics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        aria-pressed={on}
                        data-active={on}
                        onClick={() => toggle(topics, setTopics, topic)}
                        className="chip"
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            <label className="mt-6 block text-xs font-semibold text-navy">
              Credential line (shown to students)
              <input
                required
                placeholder="e.g. BUET EEE, 3rd year"
                className="field mt-1.5"
              />
            </label>

            <div className="mt-6">
              <span className="text-xs font-semibold text-navy">NID image</span>
              <label className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 rounded-[1.5rem] border border-dashed border-brand-300 bg-brand-50/60 px-5 py-7 text-center transition hover:border-brand-500">
                <Upload className="h-6 w-6 text-brand-500" />
                <span className="text-sm font-medium text-navy">Upload NID photo</span>
                <span className="max-w-sm text-xs leading-relaxed text-ink-muted">
                  Private storage, admin-only access with expiring links.
                  Never shown to students or parents.
                </span>
                <input type="file" accept="image/*" className="sr-only" />
              </label>
            </div>

            {error ? (
              <p role="alert" className="mt-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn-primary mt-7 w-full px-6 py-4 text-sm">
              <ClipboardCheck className="h-4 w-4" /> Submit for review
            </button>

            {submitted ? (
              <p role="status" className="mt-4 rounded-2xl bg-warning/10 px-4 py-3.5 text-sm leading-relaxed text-navy">
                <strong className="font-semibold">Preview only — nothing was sent.</strong>{" "}
                The application API is not connected yet, so this did not reach admin
                review. This is the exact form that will submit once it is.
              </p>
            ) : null}
          </form>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <article className="blue-panel relative overflow-hidden rounded-[2rem] p-6 text-white">
              <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
              <div className="relative">
                <Eyebrow light>Your first month</Eyebrow>
                <p className="mt-4 font-heading text-3xl font-bold leading-tight">
                  10 sessions a week
                  <br />
                  <span className="text-white/85">= ৳5,320 / month</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-white/85">
                  At ৳133 per 30-minute session, on slots you choose. Go inactive
                  any time — no schedule is forced on you.
                </p>
              </div>
            </article>

            <article className="soft-card rounded-[2rem] p-6">
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-navy">
                <FileLock2 className="h-5 w-5 text-brand-500" /> Your data stays private
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-muted">
                <li>NID is admin-only, behind expiring signed links.</li>
                <li>Students see your credential line and verified badge — never your phone number.</li>
                <li>Session recordings are for dispute review, with consent on both sides.</li>
              </ul>
            </article>

            <article className="soft-card rounded-[2rem] p-6">
              <h3 className="font-heading text-base font-bold text-navy">What students see</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Photo, verified badge, subjects, rating with count, reliability
                indicator and your open slots. Price is the same for every teacher,
                so quality — not discounting — wins bookings.
              </p>
            </article>
          </aside>
        </section>
      </main>
    </div>
  );
}
