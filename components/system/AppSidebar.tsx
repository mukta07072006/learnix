"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, House, Plus, Wallet } from "lucide-react";
import { useApp } from "@/components/AppStore";
import { taka } from "@/lib/format";
import { ROUTES, SITE, STUDENT_TABS } from "@/lib/site";

const ICONS = {
  [ROUTES.studentHome]: House,
  [ROUTES.sessions]: CalendarClock,
  [ROUTES.wallet]: Wallet,
} as const;

/** Wide-screen navigation. The phone keeps the top tab bar. */
export function AppSidebar() {
  const pathname = usePathname();
  const { ready, balance } = useApp();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-brand-100 bg-white/80 backdrop-blur px-4 py-6 lg:flex">
      <Link href={ROUTES.studentHome} className="font-heading text-lg font-bold text-navy">
        {SITE.name}
      </Link>
      <p className="mt-0.5 text-[11px] text-ink-muted">One topic. One short session.</p>

      <nav aria-label="Student" className="mt-8">
        <ul className="space-y-1">
          {STUDENT_TABS.map((tab) => {
            const Icon = ICONS[tab.href];
            const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);

            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-[0_12px_24px_-12px_rgba(0,102,255,.8)]"
                      : "text-ink-muted hover:bg-surface hover:text-navy"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2.4 : 2} />
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Link
        href={ROUTES.studentHome}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-4 py-2.5 text-sm font-semibold text-white"
      >
        <Plus className="h-4 w-4" /> New session
      </Link>

      <div className="mt-6 blue-panel rounded-[1.5rem] p-4 text-white">
        <p className="text-[11px] text-white/80">Wallet balance</p>
        <p className="mt-1 font-heading text-2xl font-bold">{ready ? taka(balance) : "..."}</p>
        <Link
          href={ROUTES.wallet}
          className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium"
        >
          Add money
        </Link>
      </div>

      <p className="mt-auto text-[11px] leading-relaxed text-ink-muted">
        Student · {SITE.city}
        <br />
        Help in minutes, not next week.
      </p>
    </aside>
  );
}
