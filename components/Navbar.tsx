"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/design/ui";
import { NAV_LINKS, ROUTES } from "@/lib/site";

/**
 * Plain top bar, deslopped: white surface, one border, solid button.
 * No glass pill, no glow, no floating chrome.
 */
export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-brand-100 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-3"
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

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={ROUTES.login}
            className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 sm:inline-flex"
          >
            Log in
          </Link>
          <Link
            href={ROUTES.studentHome}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Find a tutor
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-navy transition-colors hover:bg-brand-50 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="border-t border-brand-100 px-5 py-2 md:hidden">
          <ul className="text-sm font-medium text-navy">
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-brand-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={ROUTES.login}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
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
