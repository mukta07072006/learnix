import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import { ROUTES, SITE } from "@/lib/site";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-brand-100 bg-white px-4 py-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {SITE.name}. {SITE.city}, Bangladesh.
          </p>
          <nav className="flex gap-4">
            <Link href={ROUTES.tutorApply} className="hover:text-brand-700">
              Become a tutor
            </Link>
            <Link href={ROUTES.login} className="hover:text-brand-700">
              Log in
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
