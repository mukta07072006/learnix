import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

/** Blue-glass frame for OTP screens. One task at a time. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-3 py-8 sm:px-5">
      <div className="blue-panel relative w-full max-w-md overflow-hidden rounded-[2rem] px-5 py-8 sm:px-8">
        <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
        <div className="relative">
          <Link href="/" className="font-heading text-lg font-bold text-white">
            {SITE.name}
          </Link>
          <p className="mt-1 text-xs text-white/80">Stuck on a topic? Get a teacher in minutes.</p>
          <div className="glass-card mt-6 rounded-[1.75rem] p-5 sm:p-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
