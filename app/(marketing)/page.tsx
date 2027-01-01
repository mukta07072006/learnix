import Link from "next/link";
import Hero from "@/components/Hero";
import { ROUTES } from "@/lib/site";

const STEPS = [
  {
    title: "Say what is stuck",
    body: "Pick a subject and the exact topic. Add a photo of the problem.",
  },
  {
    title: "Book a teacher",
    body: "See the price before you pay. First session with a teacher is half price.",
  },
  {
    title: "Solve it live",
    body: "A 30-minute session on video. Rate the teacher when you finish.",
  },
];

export default function Home() {
  return (
    <div>
      <Hero />

      <section id="how-it-works" className="mx-auto w-full max-w-3xl px-4 pb-20">
        <h2 className="font-heading text-2xl font-bold text-navy">How it works</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Three steps. No subscription, no monthly plan.
        </p>

        <ol className="mt-6 space-y-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3 rounded-2xl border border-brand-100 bg-white p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-navy">{step.title}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <Link
          href={ROUTES.studentHome}
          className="mt-6 inline-flex rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-6 py-3 text-sm font-semibold text-white"
        >
          Find a tutor now
        </Link>
      </section>
    </div>
  );
}
