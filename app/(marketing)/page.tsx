import Link from "next/link";
import Hero from "@/components/Hero";
import { Avatar, Rating, VerifiedName } from "@/components/design/ui";
import { subjectById } from "@/lib/domain/catalog";
import { TUTORS } from "@/lib/domain/teachers";
import { ROUTES } from "@/lib/site";

/**
 * Landing, deslopped. Structure follows the product argument instead of
 * the template: subjects as a plain index, teachers as a list with real
 * ratings and prices, steps as numbered rows, pricing as a split with
 * the invoice, safety as a rule table, one closing panel. No eyebrow
 * pills, centred section rhythm, centre-elevated cards, icon triads,
 * fake proof or em dashes.
 */

const SUBJECT_INDEX = [
  {
    subject: "HSC Physics",
    topics: "Vectors, Current Electricity, Thermodynamics, Optics",
  },
  {
    subject: "HSC Chemistry",
    topics: "Mole Concept, Organic Chemistry, Chemical Equilibrium",
  },
  {
    subject: "HSC Math",
    topics: "Integration, Differentiation, Trigonometry, Matrices",
  },
];

const STEPS = [
  {
    title: "Say what is stuck",
    body: "Tap a subject, then the exact topic. Add a photo of the problem if you have one. Typing is optional, because a stuck student should not have to write an essay first.",
  },
  {
    title: "Book a verified teacher",
    body: "Credentials, rating and the full price are on the card before you pay. Your first session with a teacher costs ৳87 instead of ৳175, and the discount comes out of our share, not the teacher's.",
  },
  {
    title: "Solve it live, then rate it",
    body: "Thirty minutes on that one topic, with a whiteboard and your problem photo. Afterwards you rate with quick tags, so the next student sees what teaching here is actually like.",
  },
];

const AUDIENCES = [
  {
    title: "For students",
    body: "The exam is close and one concept will not click. You get a real teacher for that topic tonight, not a month of tuition you did not ask for.",
    link: { label: "Find a teacher", href: ROUTES.studentHome },
  },
  {
    title: "For teachers",
    body: "Teach the topics you know best, on your own schedule. You keep ৳133 of every ৳175 session. Commission and payout timing are published and never change silently.",
    link: { label: "Apply to teach", href: ROUTES.tutorApply },
  },
  {
    title: "For parents",
    body: "Teachers are identity-checked before they take a session. Sessions can be recorded with consent, and the student's camera stays off by design, not by promise.",
    link: { label: "Read the safety rules", href: "/#safety" },
  },
];

const SAFETY_RULES = [
  {
    rule: "Teacher identity is verified",
    how: "NID check and a subject screening before the first session. The verified badge sits next to the name everywhere a teacher appears.",
  },
  {
    rule: "Student camera stays off",
    how: "Enforced by the room itself. Students join with audio and a photo of the problem, never video.",
  },
  {
    rule: "Recording needs consent",
    how: "You agree at booking, the recording indicator stays visible, and recordings exist for dispute review.",
  },
  {
    rule: "Reporting is always one tap away",
    how: "The report button never leaves the session room. A reported first session is refunded while we review.",
  },
  {
    rule: "Money is tracked to the taka",
    how: "Wallet balance and transaction history always appear together. Refunds land back in the wallet with the reason attached.",
  },
];

export default function Home() {
  const featuredTutors = TUTORS.slice(0, 3);

  return (
    <div className="bg-white">
      <Hero />

      {/* Subjects as an index, not a pill row */}
      <section className="mx-auto max-w-6xl px-5 pt-14">
        <div className="grid gap-6 border-y border-brand-100 py-8 md:grid-cols-[0.8fr_2.2fr]">
          <h2 className="font-heading text-xl font-bold tracking-tight text-navy">
            Built for the HSC stuck moment
          </h2>
          <dl className="divide-y divide-brand-100">
            {SUBJECT_INDEX.map((row) => (
              <div
                key={row.subject}
                className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[160px_1fr]"
              >
                <dt className="text-sm font-semibold text-navy">{row.subject}</dt>
                <dd className="text-sm text-ink-muted">{row.topics}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Teachers as a list with real data */}
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-navy">
              Teachers you can book tonight
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
              Identity-checked, subject-screened, and rated by students after
              every session. Price is on the row, before any commitment.
            </p>
          </div>
          <Link
            href={ROUTES.studentHome}
            className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            See all teachers
          </Link>
        </div>

        <ul className="mt-8 divide-y divide-brand-100 border-y border-brand-100">
          {featuredTutors.map((tutor) => (
            <li key={tutor.id}>
              <Link
                href={ROUTES.teacherProfile(tutor.id)}
                className="grid items-center gap-3 py-5 transition-colors hover:bg-surface sm:grid-cols-[1fr_auto_auto] sm:gap-8 sm:px-3"
              >
                <span className="flex items-center gap-3">
                  <Avatar name={tutor.name} />
                  <span>
                    <VerifiedName
                      name={tutor.name}
                      className="font-heading text-base font-bold text-navy"
                    />
                    <span className="block text-sm text-ink-muted">
                      {tutor.expertise}.{" "}
                      {tutor.subjects
                        .map((id) => subjectById(id)?.name ?? id)
                        .join(", ")}
                      .
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-4 pl-[3.75rem] sm:pl-0">
                  <Rating value={tutor.ratingAverage} count={tutor.ratingCount} />
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      tutor.availableNow ? "text-success" : "text-ink-muted"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        tutor.availableNow ? "bg-success" : "bg-slate-300"
                      }`}
                    />
                    {tutor.availableNow ? "Available now" : "Book a slot"}
                  </span>
                </span>
                <span className="pl-[3.75rem] text-left sm:pl-0 sm:text-right">
                  <span className="font-heading text-lg font-bold text-navy">
                    ৳87
                  </span>{" "}
                  <span className="text-sm text-ink-muted line-through">৳175</span>
                  <span className="block text-xs text-ink-muted">
                    first session, 30 minutes
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works as numbered rows */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-20">
        <h2 className="max-w-lg font-heading text-3xl font-bold tracking-tight text-navy">
          From stuck to solving, in three taps
        </h2>
        <ol className="mt-8 divide-y divide-brand-100 border-y border-brand-100">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid gap-2 py-6 sm:grid-cols-[64px_240px_1fr] sm:gap-6"
            >
              <span className="font-heading text-2xl font-bold text-brand-500">
                {index + 1}
              </span>
              <h3 className="font-heading text-lg font-bold text-navy">
                {step.title}
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing split with the invoice */}
      <section className="mx-auto max-w-6xl px-5 pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-navy">
              The first session is half price. The guarantee is not.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-muted">
              If the session does not help, you get the full amount back. No
              forms, no argument, no credit locked inside the app. The
              discount comes out of our commission, so the teacher still
              earns the full ৳133 and has no reason to treat a first session
              as a lesser one.
            </p>
            <Link
              href={ROUTES.studentHome}
              className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Book a first session for ৳87
            </Link>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-surface p-6">
            <p className="text-sm font-semibold text-navy">
              What a first session costs
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Session price, 30 minutes</dt>
                <dd className="font-medium text-navy">৳175</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">First-session discount, on us</dt>
                <dd className="font-medium text-success">-৳88</dd>
              </div>
              <div className="flex justify-between border-t border-brand-100 pt-3">
                <dt className="font-semibold text-navy">You pay from wallet</dt>
                <dd className="font-heading text-xl font-bold text-navy">৳87</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Teacher receives</dt>
                <dd className="font-medium text-navy">৳133</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Platform commission, 20%</dt>
                <dd className="font-medium text-navy">৳35</dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-brand-100 pt-4 text-sm text-ink-muted">
              Not satisfied? The full ৳87 returns to your wallet.
            </p>
          </div>
        </div>
      </section>

      {/* Audiences as plain columns */}
      <section className="mx-auto max-w-6xl px-5 pt-20">
        <div className="grid gap-8 md:grid-cols-3">
          {AUDIENCES.map((audience) => (
            <article key={audience.title} className="border-t border-brand-100 pt-5">
              <h3 className="font-heading text-lg font-bold text-navy">
                {audience.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {audience.body}
              </p>
              <Link
                href={audience.link.href}
                className="mt-4 inline-block text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                {audience.link.label}
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Safety as a rule table */}
      <section id="safety" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-20">
        <h2 className="font-heading text-3xl font-bold tracking-tight text-navy">
          Safety rules, and how each one is enforced
        </h2>
        <dl className="mt-8 divide-y divide-brand-100 border-y border-brand-100">
          {SAFETY_RULES.map((item) => (
            <div
              key={item.rule}
              className="grid gap-1 py-4 sm:grid-cols-[280px_1fr] sm:gap-8"
            >
              <dt className="text-sm font-semibold text-navy">{item.rule}</dt>
              <dd className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                {item.how}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* One closing panel, left-aligned, no duplicate split section */}
      <section className="px-3 pb-16 pt-20 sm:px-5">
        <div className="blue-panel mx-auto max-w-6xl rounded-3xl px-5 py-10 sm:px-10 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="max-w-xl font-heading text-3xl font-bold leading-tight tracking-tight text-white">
                Help tonight, not next week.
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/85">
                Pick the topic, see the price, book the teacher. First
                session ৳87 with a full money-back guarantee.
              </p>
              <p className="font-bangla mt-2 text-sm font-medium text-white/90" lang="bn">
                আজ রাতেই বুঝে নাও, আগামী সপ্তাহে নয়।
              </p>
            </div>
            <Link
              href={ROUTES.studentHome}
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
            >
              Find a teacher
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
