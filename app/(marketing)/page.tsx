import Link from "next/link";
import {
  BadgeCheck,
  CameraOff,
  GraduationCap,
  HeartHandshake,
  ReceiptText,
  ShieldCheck,
  Timer,
  Users,
  Wallet,
} from "lucide-react";
import Hero from "@/components/Hero";
import { ROUTES } from "@/lib/site";

const SUBJECT_CHIPS = [
  "HSC Physics",
  "HSC Chemistry",
  "HSC Math",
  "Vectors",
  "Organic Chemistry",
  "Integration",
  "Current Electricity",
];

const AUDIENCES = [
  {
    icon: GraduationCap,
    title: "Students",
    body: "Tap a subject, tap the exact topic, book a verified teacher. Photo of the problem welcome, typing optional.",
    meta: "Help in minutes",
    featured: false,
  },
  {
    icon: Users,
    title: "Teachers",
    body: "Teach the topics you know best, on your schedule. Commission and payout timing are published, never changed silently.",
    meta: "Fair, prompt payout",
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
  { icon: BadgeCheck, label: "NID-verified teachers" },
  { icon: CameraOff, label: "Student camera off" },
  { icon: ShieldCheck, label: "Recording with consent" },
  { icon: ReceiptText, label: "Every taka in the ledger" },
];

export default function Home() {
  return (
    <div className="bg-white">
      <Hero />

      {/* Subject strip (reference: trusted-by pill row, without fake logos) */}
      <section className="mx-auto max-w-6xl px-5 py-14 text-center">
        <h2 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
          Built for the <span className="text-brand-500">HSC stuck moment</span>
        </h2>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {SUBJECT_CHIPS.map((chip) => (
            <li
              key={chip}
              className="soft-card rounded-full px-4 py-2 text-sm font-medium text-navy"
            >
              {chip}
            </li>
          ))}
        </ul>
      </section>

      {/* Audience cards (reference: three cards, centre elevated blue) */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-5 pb-20 text-center">
        <span className="eyebrow-pill">Easy to use</span>
        <h2 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-bold leading-tight text-navy sm:text-4xl">
          The most powerful and <span className="text-brand-500">easy to use</span>{" "}
          way to get unstuck
        </h2>

        <div className="mt-10 grid items-stretch gap-4 text-left md:grid-cols-3">
          {AUDIENCES.map((item) => (
            <article
              key={item.title}
              className={
                item.featured
                  ? "blue-panel relative overflow-hidden rounded-[1.75rem] p-6 text-white md:-translate-y-3"
                  : "soft-card rounded-[1.75rem] p-6"
              }
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full ${
                  item.featured ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                }`}
              >
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-heading text-xl font-bold">{item.title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${item.featured ? "text-white/85" : "text-ink-muted"}`}>
                {item.body}
              </p>
              <p className={`mt-5 text-xs font-semibold ${item.featured ? "text-white" : "text-brand-700"}`}>
                {item.meta}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Guarantee / booking card (reference: centred invoice card) */}
      <section className="mx-auto max-w-6xl px-5 pb-20 text-center">
        <span className="eyebrow-pill">First-session guarantee</span>
        <h2 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-bold leading-tight text-navy sm:text-4xl">
          Rewards that are endlessly <span className="text-brand-500">rewarding</span>{" "}
          for every session
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-ink-muted">
          Half price on your first session with a teacher. If it does not help,
          the full amount goes back to your wallet.
        </p>

        <div className="soft-card mx-auto mt-10 max-w-xl rounded-[1.75rem] p-6 text-left">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <p className="font-heading text-base font-bold text-navy">HSC Physics · Vectors</p>
                <p className="text-xs text-ink-muted">30 minutes · verified teacher</p>
              </div>
            </div>
            <p className="font-heading text-xl font-bold text-navy">৳87</p>
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
              <dt className="text-ink-muted">Session price</dt>
              <dd className="font-medium text-navy">৳175</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
              <dt className="text-ink-muted">First-session discount</dt>
              <dd className="font-medium text-success">−৳88</dd>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
              <dt className="text-ink-muted">Teacher still receives</dt>
              <dd className="font-medium text-navy">৳133</dd>
            </div>
          </dl>
          <Link
            href={ROUTES.studentHome}
            className="mt-5 block rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700 px-5 py-3.5 text-center text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(0,102,255,.8)]"
          >
            Book from wallet
          </Link>
          <p className="mt-3 text-center text-xs text-ink-muted">
            Full money-back if the session does not help.
          </p>
        </div>
      </section>

      {/* Safety (reference: floating chips around a central card) */}
      <section className="mx-auto max-w-6xl px-5 pb-20 text-center">
        <span className="eyebrow-pill">Safe by design</span>
        <h2 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-bold leading-tight text-navy sm:text-4xl">
          Keep your learning secure <span className="text-brand-500">always</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-ink-muted">
          A stranger teaching a minor needs visible safeguards, not promises.
        </p>
        <ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2">
          {SAFETY.map((item) => (
            <li
              key={item.label}
              className="soft-card flex items-center gap-3 rounded-full px-5 py-3.5 text-left text-sm font-medium text-navy"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <item.icon className="h-4 w-4" />
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      {/* Minutes split (reference: collect within minutes) */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-24 md:grid-cols-2">
        <div>
          <span className="eyebrow-pill">Instant help</span>
          <h2 className="mt-4 font-heading text-3xl font-bold leading-tight text-navy sm:text-4xl">
            Get help within <span className="text-brand-500">minutes</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
            Pick the topic, see who is available now, pay from your wallet and
            join the room. The whole flow is built for one hand on a phone with
            patchy data.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-navy">
            {["Tap, don't type", "Price before you pay", "Bangla-first", "Works on 3G"].map(
              (chip) => (
                <li key={chip} className="soft-card rounded-full px-3.5 py-2">
                  {chip}
                </li>
              )
            )}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={ROUTES.studentHome}
              className="rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(0,102,255,.8)]"
            >
              Find a teacher now
            </Link>
            <Link
              href={ROUTES.tutorApply}
              className="soft-card rounded-full px-6 py-3 text-sm font-semibold text-brand-700"
            >
              Teach on Learnix
            </Link>
          </div>
        </div>

        <div className="soft-card rounded-[1.75rem] p-6">
          <p className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            <Timer className="h-4 w-4 text-brand-500" /> Next available session
          </p>
          <p className="mt-3 font-heading text-2xl font-bold text-navy">Today, in 12 minutes</p>
          <div className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <span className="text-ink-muted">Subject</span>
              <span className="font-medium text-navy">HSC Chemistry</span>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <span className="text-ink-muted">Topic</span>
              <span className="font-medium text-navy">Mole concept</span>
            </div>
            <div className="flex justify-between rounded-2xl bg-surface px-4 py-3">
              <span className="text-ink-muted">Teacher</span>
              <span className="inline-flex items-center gap-1 font-medium text-navy">
                Sadia Rahman <BadgeCheck className="h-4 w-4 text-brand-500" />
              </span>
            </div>
          </div>
          <p className="mt-5 rounded-2xl bg-brand-50 px-4 py-3 text-center text-sm font-semibold text-brand-700">
            Session booked successfully
          </p>
        </div>
      </section>
    </div>
  );
}
