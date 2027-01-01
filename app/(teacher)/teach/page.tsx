"use client";

import { useState } from "react";
import { BadgeCheck, ShieldCheck, Wallet } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { SUBJECTS } from "@/lib/domain/catalog";

/**
 * Tutor application. Terms are shown before the form (fairness promise).
 * Submission is a local preview until the application API + private NID
 * upload are connected; it never claims the application was received.
 */
export default function TutorApplyPage() {
  const [submitted, setSubmitted] = useState(false);
  const [subjects, setSubjects] = useState<string[]>([]);

  const toggle = (id: string) =>
    setSubjects((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  return (
    <ScreenShell
      eyebrow="Teach on Learnix"
      title="Become a tutor"
      subtitle="Verified teachers only. Fair commission, payout terms shown before you apply."
      width="wide"
    >
      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          {[
            {
              icon: Wallet,
              title: "৳133 per 30-minute session",
              body: "Student pays ৳175. Commission is 20% (৳35), published here and on your dashboard.",
            },
            {
              icon: ShieldCheck,
              title: "Payout after a short buffer",
              body: "Earnings show immediately. Real bKash payout releases after the dispute window.",
            },
            {
              icon: BadgeCheck,
              title: "Provisional first",
              body: "New teachers start capped at 5 sessions, then move to full status after review.",
            },
          ].map((item) => (
            <article key={item.title} className="soft-card rounded-[1.5rem] p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <item.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-heading text-base font-bold text-navy">{item.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </article>
          ))}
        </div>

        <form
          className="soft-card rounded-[1.75rem] p-5 sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <h2 className="font-heading text-lg font-bold text-navy">Application</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-navy">
              Full name
              <input
                required
                placeholder="Your name"
                className="mt-1.5 w-full rounded-2xl border border-brand-100 bg-surface px-4 py-3 text-sm outline-none focus:border-brand-500"
              />
            </label>
            <label className="block text-xs font-medium text-navy">
              Mobile (bKash payout)
              <input
                required
                inputMode="numeric"
                placeholder="+8801XXXXXXXXX"
                className="mt-1.5 w-full rounded-2xl border border-brand-100 bg-surface px-4 py-3 text-sm outline-none focus:border-brand-500"
              />
            </label>
          </div>

          <fieldset className="mt-5">
            <legend className="text-xs font-medium text-navy">Subjects you can teach</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUBJECTS.map((subject) => {
                const active = subjects.includes(subject.id);
                return (
                  <button
                    key={subject.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle(subject.id)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-gradient-to-r from-brand-500 to-brand-700 text-white"
                        : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                    }`}
                  >
                    {subject.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="mt-5 block text-xs font-medium text-navy">
            Credential line (shown to students)
            <input
              required
              placeholder="e.g. BUET EEE, 3rd year"
              className="mt-1.5 w-full rounded-2xl border border-brand-100 bg-surface px-4 py-3 text-sm outline-none focus:border-brand-500"
            />
          </label>

          <label className="mt-4 block text-xs font-medium text-navy">
            NID image (private, admin-only)
            <input
              type="file"
              accept="image/*"
              className="mt-1.5 w-full rounded-2xl border border-dashed border-brand-300 bg-brand-50/60 px-4 py-3 text-sm text-ink-muted"
            />
          </label>
          <p className="mt-2 text-xs text-ink-muted">
            Stored in private storage with expiring admin-only access. Never shown to students.
          </p>

          <button
            type="submit"
            className="mt-6 w-full rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(0,102,255,.8)]"
          >
            Submit for review
          </button>
          {submitted ? (
            <p className="mt-3 rounded-2xl bg-warning/10 px-4 py-3 text-xs leading-relaxed text-navy">
              Preview only: the application API is not connected yet, so nothing
              was sent. This form is the exact shape that will submit to admin review.
            </p>
          ) : null}
        </form>
      </section>
    </ScreenShell>
  );
}
