"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, House, Wallet } from "lucide-react";
import { useApp } from "@/components/AppStore";
import { Logo } from "@/components/design/ui";
import { taka } from "@/lib/format";
import { ROUTES, STUDENT_TABS } from "@/lib/site";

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

/**
 * Mobile student chrome: floating glass pill bar (logo + wallet) on top,
 * thumb-reach pill tabs fixed at the bottom. Hidden on wide screens,
 * where the sidebar takes over.
 */
export function AppHeader() {
  const pathname = usePathname();
  const { ready, balance } = useApp();

  return (
    <div className="lg:hidden">
      <header className="sticky top-3 z-40 px-4">
        <div className="glass-card flex items-center justify-between rounded-full py-2 pl-4 pr-2">
          <Link href={ROUTES.studentHome} aria-label="Learnix home">
            <Logo />
          </Link>
          <Link
            href={ROUTES.wallet}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(0,102,255,.9)]"
          >
            <Wallet className="h-4 w-4" />
            {ready ? taka(balance) : "…"}
          </Link>
        </div>
      </header>

      <nav
        aria-label="Student"
        className="fixed inset-x-4 bottom-4 z-40"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="glass-card flex gap-1 rounded-full p-1.5">
          {STUDENT_TABS.map((tab) => {
            const Icon = ICONS[tab.href];
            const active = isActive(pathname, tab.href);
            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-[13px] font-semibold transition ${
                    active
                      ? "bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_12px_24px_-12px_rgba(0,102,255,.9)]"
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
  );
}
