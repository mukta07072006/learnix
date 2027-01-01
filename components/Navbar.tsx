"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/design/ui";
import { NAV_LINKS, ROUTES } from "@/lib/site";

/**
 * Glass pill navigation (reference trait), CSS-only motion so it stays
 * light on patchy 3G. One primary CTA: Find a tutor.
 */
export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 px-3 sm:top-6 sm:px-5">
      <nav
        aria-label="Main"
        className="glass-card pointer-events-auto mx-auto flex w-full max-w-5xl items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 sm:pl-5"
      >
        <Link href={ROUTES.landing} aria-label="Learnix home" className="shrink-0">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-7 text-sm font-medium text-ink-muted md:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="transition-colors hover:text-brand-700">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            href={ROUTES.login}
            className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 sm:inline-flex"
          >
            Log in
          </Link>
          <Link href={ROUTES.studentHome} className="btn-primary px-5 py-2.5 text-sm">
            Find a tutor
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-navy transition-colors hover:bg-brand-50 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="glass-card pointer-events-auto mx-auto mt-2 w-full max-w-5xl rounded-[1.75rem] p-3 md:hidden">
          <ul className="space-y-1 text-sm font-medium text-navy">
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 transition-colors hover:bg-brand-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={ROUTES.login}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-4 py-3 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                Log in
              </Link>
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
