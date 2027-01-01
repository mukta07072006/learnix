import Link from "next/link";
import {
  BadgeCheck,
  CameraOff,
  Flag,
  GraduationCap,
  HeartHandshake,
  MousePointerClick,
  ReceiptText,
  ShieldCheck,
  Timer,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import Hero from "@/components/Hero";
import { TeacherCard } from "@/components/design/TeacherCard";
import { Eyebrow, GhostLink, PrimaryLink, SectionHeading } from "@/components/design/ui";
import { TUTORS } from "@/lib/domain/teachers";
import { ROUTES } from "@/lib/site";

/**
 * Landing (Blueprint 11.5) in the reference structure: hero, subject pill
 * row, teacher proof, centred headings with a blue accent word, three-card
 * rows with the centre elevated, invoice-style guarantee card, floating
 * safety chips, split "within minutes" section, final CTA.
 * No invented numbers, logos or testimonials anywhere.
 */

const SUBJECT_CHIPS = [
  "HSC Physics",
  "HSC Chemistry",
  "HSC Math",
  "Vectors",
  "Organic Chemistry",
  "Integration",
  "Current Electricity",
  "Mole Concept",
];

const STEPS = [
  {
    icon: MousePointerClick,
    title: "Say what is stuck",
    body: "Tap a subject, tap the exact topic. Add a photo of the problem if you have one. Typing is optional.",
    meta: "Under a minute",
    featured: false,
  },
  {
    icon: Users,
    title: "Book a verified teacher",
    body: "See credentials, rating and the full price before you pay. First session with a teacher is half price.",
    meta: "৳87 first session",
    featured: true,
  },
  {
    icon: Video,
    title: "Solve it live",
    body: "A 30-minute live session on that one topic. Rate the teacher with quick tags when you finish.",
    meta: "Help in minutes",
    featured: false,
  },
];

const AUDIENCES = [
  {
    icon: GraduationCap,
    title: "Students",
    body: "Exam close and one concept will not click? Get a real teacher for that topic, not a month of tuition.",
    meta: "Pay per session",
    featured: false,
  },
  {
    icon: Users,
    title: "Teachers",
    body: "Teach the topics you know best, on your schedule. Commission and payout timing are published, never changed silently.",
    meta: "৳133 per session",
    featured: true,
  },
  {
    icon: HeartHandshake,
    title: "Parents",
    body: "Verified identity, visible credentials, recorded sessions and a student camera that stays off by default.",
    meta: "Safety you can see",
    featured: false,
  },
];

const SAFETY = [
  { icon: BadgeCheck, label: "NID-verified teachers, badge on every card" },
  { icon: CameraOff, label: "Student camera off by design" },
  { icon: ShieldCheck, label: "Recording only with consent at booking" },
  { icon: Flag, label: "Report button always visible in the room" },
  { icon: ReceiptText, label: "Every taka tracked in the wallet ledger" },
  { icon: Wallet, label: "Full refund if the teacher does not join" },
];

export default function Home() {
  const featuredTutors = TUTORS.slice(0, 3);

  return (
    <div className="bg-white">
      <Hero />

      {/* Subject pill row (reference: trusted-by row, without fake logos) */}
      <section className="mx-auto max-w-6xl px-5 py-14 text-center sm:py-16">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Built for the <span className="text-brand-500">HSC stuck moment</span>
        </h2>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {SUBJECT_CHIPS.map((chip) => (
            <li key={chip}>
              <Link href={ROUTES.studentHome} className="chip">
                {chip}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Social proof: real teacher cards, ratings from the catalog */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:pb-24">
        <SectionHeading
          eyebrow="Verified teachers"
          title="Meet teachers students"
          accent="actually rate"
          sub="Every teacher is identity-checked and reviewed before taking sessions. Price and rating are visible before you commit."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTutors.map((tutor) => (
            <TeacherCard key={tutor.id} tutor={tutor} />
          ))}
        </div>
        <div className="mt-8 text-center">
          <GhostLink href={ROUTES.studentHome}>See all teachers</GhostLink>
        </div>
      </section>

      {/* How it works: three cards, centre elevated blue */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-28 px-5 pb-20 sm:pb-24">
        <SectionHeading
          eyebrow="Easy to use"
          title="The most powerful and"
          accent="easy to use"
          after="way to get unstuck"
          sub="Three steps. No subscription, no monthly plan, no waiting for a batch to start."
        />
        <div className="mt-10 grid items-stretch gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <article
              key={step.title}
              className={
                step.featured
                  ? "blue-panel relative overflow-hidden rounded-[1.75rem] p-6 text-white md:-translate-y-3"
                  : "soft-card rounded-[1.75rem] p-6"
              }
            >
              {step.featured ? (
                <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
              ) : null}
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${
                      step.featured ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`font-heading text-sm font-bold ${
                      step.featured ? "text-white/70" : "text-brand-300"
                    }`}
                  >
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold">{step.title}</h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    step.featured ? "text-white/85" : "text-ink-muted"
                  }`}
                >
                  {step.body}
                </p>
                <p
                  className={`mt-5 text-xs font-semibold ${
                    step.featured ? "text-white" : "text-brand-700"
                  }`}
                >
                  {step.meta}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Guarantee / pricing: centred invoice-style card */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:pb-24">
        <SectionHeading
          eyebrow="First-session guarantee"
          title="Rewards that are endlessly"
          accent="rewarding"
          after="for every session"
          sub="Half price on your first session with a teacher. If it does not help, the full amount goes back to your wallet."
        />
        <div className="soft-card mx-auto mt-10 max-w-xl rounded-[1.75rem] p-6 text-left sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <p className="font-heading text-base font-bold text-navy">
                  HSC Physics · Vectors
                </p>
                <p className="text-xs text-ink-muted">30 minutes · verified teacher</p>
              </div>
            </div>
            <p className="font-heading text-2xl font-bold text-navy">৳87</p>
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
              <dt className="text-ink-muted">Session price</dt>
              <dd className="font-medium text-navy">৳175</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
              <dt className="text-ink-muted">First-session discount</dt>
              <dd className="font-semibold text-success">−৳88</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
              <dt className="text-ink-muted">You pay from wallet</dt>
              <dd className="font-semibold text-navy">৳87</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-brand-50 px-4 py-2.5">
              <dt className="text-brand-700">Teacher still receives</dt>
              <dd className="font-semibold text-brand-700">৳133</dd>
            </div>
          </dl>
          <Link href={ROUTES.studentHome} className="btn-primary mt-5 w-full px-5 py-3.5 text-sm">
            Book from wallet
          </Link>
          <p className="mt-3 text-center text-xs text-ink-muted">
            Full money-back if the session does not help. The discount is on us,
            never taken from the teacher.
          </p>
        </div>
      </section>

      {/* Audience cards */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:pb-24">
        <SectionHeading
          eyebrow="For everyone"
          title="Fair for students,"
          accent="fair for teachers"
          sub="Transparent pricing and terms, published up front and never changed silently."
        />
        <div className="mt-10 grid items-stretch gap-4 md:grid-cols-3">
          {AUDIENCES.map((item) => (
            <article
              key={item.title}
              className={
                item.featured
                  ? "blue-panel relative overflow-hidden rounded-[1.75rem] p-6 text-white md:-translate-y-3"
                  : "soft-card rounded-[1.75rem] p-6"
              }
            >
              {item.featured ? (
                <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
              ) : null}
              <div className="relative">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${
                    item.featured ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold">{item.title}</h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    item.featured ? "text-white/85" : "text-ink-muted"
                  }`}
                >
                  {item.body}
                </p>
                <p
                  className={`mt-5 text-xs font-semibold ${
                    item.featured ? "text-white" : "text-brand-700"
                  }`}
                >
                  {item.meta}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verification + safety: floating pill chips */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:pb-24">
        <SectionHeading
          eyebrow="Safe by design"
          title="Keep your learning secure"
          accent="always"
          sub="A stranger teaching a minor needs visible safeguards, not promises. Verification, recording rules and refunds are built into every session."
        />
        <ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2">
          {SAFETY.map((item) => (
            <li
              key={item.label}
              className="soft-card flex items-center gap-3 rounded-full py-3 pl-3 pr-5 text-sm font-medium text-navy"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <item.icon className="h-4 w-4" />
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      {/* Split: within minutes */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 sm:pb-24 md:grid-cols-2">
        <div>
          <Eyebrow>Instant help</Eyebrow>
          <h2 className="mt-4 font-heading text-3xl font-bold leading-[1.15] tracking-tight text-navy sm:text-4xl">
            Get help within <span className="text-brand-500">minutes</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
            Pick the topic, see who is available now, pay from your wallet and
            join the room. The whole flow is built for one hand on a phone with
            patchy data.
          </p>
          <p className="font-bangla mt-3 text-sm font-medium text-navy" lang="bn">
            পরীক্ষার আগের রাতে আটকে গেলেও, সাহায্য পাশেই আছে।
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {["Tap, don't type", "Price before you pay", "Bangla-first", "Works on 3G"].map(
              (chip) => (
                <li key={chip} className="chip">
                  {chip}
                </li>
              )
            )}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <PrimaryLink href={ROUTES.studentHome}>Find a teacher now</PrimaryLink>
            <GhostLink href={ROUTES.tutorApply}>Teach on Learnix</GhostLink>
          </div>
        </div>

        <div className="soft-card rounded-[1.75rem] p-6 sm:p-7">
          <p className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            <Timer className="h-4 w-4 text-brand-500" /> Your next session
          </p>
          <p className="mt-3 font-heading text-2xl font-bold text-navy">
            One topic. Thirty minutes. Solved.
          </p>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <dt className="text-ink-muted">Subject</dt>
              <dd className="font-medium text-navy">HSC Chemistry</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <dt className="text-ink-muted">Topic</dt>
              <dd className="font-medium text-navy">Mole concept</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <dt className="text-ink-muted">First session</dt>
              <dd className="font-semibold text-navy">
                ৳87 <span className="font-normal text-ink-muted line-through">৳175</span>
              </dd>
            </div>
          </dl>
          <p className="mt-5 rounded-full bg-brand-50 px-4 py-3 text-center text-sm font-semibold text-brand-700">
            Money-back if it does not help
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-3 pb-16 sm:px-5 sm:pb-20">
        <div className="blue-panel relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-5 py-14 text-center sm:rounded-[2.5rem] sm:px-10">
          <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
          <div className="relative">
            <Eyebrow light>Start today</Eyebrow>
            <h2 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl">
              Your next stuck topic is one tap away
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/85">
              First session ৳87, full money-back guarantee, verified teacher.
              Help in minutes, not next week.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href={ROUTES.studentHome}
                className="rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-brand-700 shadow-lg transition hover:bg-brand-50"
              >
                Find a teacher
              </Link>
              <Link
                href={ROUTES.tutorApply}
                className="rounded-full bg-white/15 px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition hover:bg-white/25"
              >
                Become a tutor
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
