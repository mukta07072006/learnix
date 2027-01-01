import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, ShieldCheck, Wallet } from "lucide-react";
import { Eyebrow, Logo } from "@/components/design/ui";
import { ROUTES } from "@/lib/site";

const ASSURANCES = [
  { icon: BadgeCheck, label: "Verified teachers only" },
  { icon: Wallet, label: "First session ৳87, money-back" },
  { icon: ShieldCheck, label: "Student camera stays off" },
];

/**
 * Auth frame: blue-glass pitch panel beside the form on wide screens,
 * stacked with the form first on phones. One task at a time.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-3 py-6 sm:px-5 sm:py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] shadow-[0_32px_80px_-32px_rgba(0,82,214,.45)] sm:rounded-[2.5rem] lg:grid-cols-2">
        {/* Pitch panel */}
        <section className="blue-panel relative overflow-hidden px-6 py-8 sm:px-8 lg:py-12">
          <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
          <div className="relative">
            <Link href={ROUTES.landing} aria-label="Learnix home">
              <Logo light />
            </Link>
            <div className="mt-8 hidden lg:block">
              <Eyebrow light>Help in minutes</Eyebrow>
              <h2 className="mt-4 font-heading text-3xl font-bold leading-[1.15] tracking-tight text-white">
                Stuck on a topic?
                <br />
                A verified teacher is one tap away.
              </h2>
              <p className="font-bangla mt-3 text-sm font-medium text-white/90" lang="bn">
                আটকে গেছো? একজন যাচাইকৃত শিক্ষক এখনই বুঝিয়ে দেবেন।
              </p>
              <ul className="mt-8 space-y-2.5">
                {ASSURANCES.map((item) => (
                  <li
                    key={item.label}
                    className="glass-card flex items-center gap-3 rounded-full py-2.5 pl-3 pr-5 text-sm font-medium text-navy"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                      <item.icon className="h-4 w-4" />
                    </span>
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-xs text-white/80 lg:hidden">
              Stuck on a topic? Get a verified teacher in minutes.
            </p>
          </div>
        </section>

        {/* Form panel */}
        <section className="bg-white px-5 py-8 sm:px-8 lg:py-12">
          <div className="rise-in mx-auto w-full max-w-sm">{children}</div>
        </section>
      </div>
    </main>
  );
}
