import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import { Logo } from "@/components/design/ui";
import { ROUTES, SITE } from "@/lib/site";

const FOOTER_LINKS = [
  { label: "Find a tutor", href: ROUTES.studentHome },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Safety rules", href: "/#safety" },
  { label: "Become a tutor", href: ROUTES.tutorApply },
  { label: "Log in", href: ROUTES.login },
  { label: "Create account", href: ROUTES.signup },
] as const;

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-brand-100 px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href={ROUTES.landing} aria-label="Learnix home">
              <Logo />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
              {SITE.tagline} One topic, one short session, one verified
              teacher.
            </p>
            <p className="font-bangla mt-2 text-sm font-medium text-navy" lang="bn">
              আটকে গেলে, শিক্ষক পাশেই।
            </p>
          </div>

          <nav aria-label="Footer">
            <ul className="flex max-w-sm flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted sm:justify-end">
              {FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-brand-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-1 border-t border-brand-100 pt-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}, {SITE.city}, Bangladesh.
          </p>
          <p>First session ৳87, full money-back guarantee.</p>
        </div>
      </footer>
    </>
  );
}
