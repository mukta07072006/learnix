"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, House, Plus, ShieldCheck, Wallet } from "lucide-react";
import { useApp } from "@/components/AppStore";
import { Logo } from "@/components/design/ui";
import { taka } from "@/lib/format";
import { ROUTES, SITE, STUDENT_TABS } from "@/lib/site";

const ICONS = {
  [ROUTES.studentHome]: House,
  [ROUTES.sessions]: CalendarClock,
  [ROUTES.wallet]: Wallet,
} as const;

function isActive(pathname: string, href: string): boolean {
  if (href === ROUTES.studentHome) {
    return (
      pathname === href ||
      pathname.startsWith("/teachers/") ||
      pathname.startsWith("/book/")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Wide-screen glass sidebar. The phone keeps the pill header + bottom tabs. */
export function AppSidebar() {
  const pathname = usePathname();
  const { ready, balance } = useApp();

  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col px-4 py-5 lg:flex">
      <div className="glass-card flex h-full flex-col rounded-[2rem] p-5">
        <Link href={ROUTES.studentHome} aria-label="Learnix home">
          <Logo />
        </Link>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          One topic. One short session.
          <br />
          Help in minutes, not next week.
        </p>

        <nav aria-label="Student" className="mt-8">
          <ul className="space-y-1.5">
            {STUDENT_TABS.map((tab) => {
              const Icon = ICONS[tab.href];
              const active = isActive(pathname, tab.href);
              return (
                <li key={tab.href}>
                  <Link
                    href={tab.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_14px_28px_-14px_rgba(0,102,255,.9)]"
                        : "text-ink-muted hover:bg-brand-50 hover:text-navy"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={active ? 2.4 : 2} />
                    {tab.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <Link href={ROUTES.studentHome} className="btn-primary mt-6 w-full px-5 py-3 text-sm">
          <Plus className="h-4 w-4" /> New session
        </Link>

        <div className="blue-panel relative mt-6 overflow-hidden rounded-[1.5rem] p-5 text-white">
          <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
          <div className="relative">
            <p className="text-xs text-white/80">Wallet balance</p>
            <p className="mt-1 font-heading text-3xl font-bold">
              {ready ? taka(balance) : "…"}
            </p>
            <Link
              href={ROUTES.wallet}
              className="mt-3 inline-flex rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-semibold ring-1 ring-white/40 backdrop-blur transition hover:bg-white/30"
            >
              Add money
            </Link>
          </div>
        </div>

        <p className="mt-auto flex items-start gap-2 pt-6 text-[11px] leading-relaxed text-ink-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
          Verified teachers · student camera off · {SITE.city}
        </p>
      </div>
    </aside>
  );
}
