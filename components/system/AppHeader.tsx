"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, CalendarClock, Wallet } from "lucide-react";
import { useApp } from "@/components/AppStore";
import { taka } from "@/lib/format";
import { ROUTES, SITE, STUDENT_TABS } from "@/lib/site";

const ICONS = {
  [STUDENT_TABS[0].href]: House,
  [STUDENT_TABS[1].href]: CalendarClock,
  [STUDENT_TABS[2].href]: Wallet,
} as const;

/**
 * Top bar for the student area: brand, wallet balance and the three tabs.
 * It stays at the top on scroll, so the screen keeps its full height and the
 * controls sit where the thumb reaches the top of the phone.
 */
export function AppHeader() {
  const pathname = usePathname();
  const { ready, balance } = useApp();

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-surface/90 backdrop-blur-md lg:hidden">
      <div className="mx-auto w-full max-w-5xl px-4 pt-3">
        <div className="flex items-center justify-between">
          <Link href={ROUTES.studentHome} className="font-heading text-base font-bold text-navy">
            {SITE.name}
          </Link>

          <Link
            href={ROUTES.wallet}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-300 bg-white px-3 py-1 text-xs font-semibold text-brand-700"
          >
            <Wallet className="h-3.5 w-3.5" />
            {ready ? taka(balance) : "..."}
          </Link>
        </div>

        <nav aria-label="Student" className="mt-3">
          <ul className="flex gap-1 rounded-full bg-brand-50 p-1">
            {STUDENT_TABS.map((tab) => {
              const Icon = ICONS[tab.href];
              const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);

              return (
                <li key={tab.href} className="flex-1">
                  <Link
                    href={tab.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-white text-brand-700 shadow-[0_2px_8px_-4px_rgba(13,27,46,0.4)]"
                        : "text-ink-muted hover:text-navy"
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
      </div>

      {/* Small gap under the tabs, so the page title does not touch them. */}
      <div className="h-2" />
    </header>
  );
}
