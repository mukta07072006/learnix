import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

/** Centered card frame for OTP screens. No navbar: one task at a time. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link href="/" className="font-heading text-lg font-bold text-navy">
          {SITE.name}
        </Link>
        <div className="mt-5 rounded-3xl border border-brand-100 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(13,27,46,0.4)]">
          {children}
        </div>
      </div>
    </main>
  );
}
