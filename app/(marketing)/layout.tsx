import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import { Logo } from "@/components/design/ui";
import { ROUTES, SITE } from "@/lib/site";

const FOOTER_COLUMNS = [
  {
    title: "Learn",
    links: [
      { label: "Find a tutor", href: ROUTES.studentHome },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Wallet", href: ROUTES.wallet },
    ],
  },
  {
    title: "Teach",
    links: [
      { label: "Become a tutor", href: ROUTES.tutorApply },
      { label: "Teacher dashboard", href: ROUTES.teacherDashboard },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: ROUTES.login },
      { label: "Create account", href: ROUTES.signup },
    ],
  },
] as const;

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-brand-100 bg-surface px-5 pb-10 pt-14">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href={ROUTES.landing} aria-label="Learnix home">
              <Logo />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
              {SITE.tagline} One topic, one short session, one verified teacher.
            </p>
            <p className="font-bangla mt-2 text-sm font-medium text-navy" lang="bn">
              আটকে গেলে, শিক্ষক পাশেই।
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-navy">
                {column.title}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="transition-colors hover:text-brand-700">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-2 border-t border-brand-100 pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. {SITE.city}, Bangladesh.
          </p>
          <p>First session ৳87 · Money-back guarantee · Verified teachers</p>
        </div>
      </footer>
    </>
  );
}
