"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { UsersRound, Menu, X } from "lucide-react";
import { NAV_LINKS, ROUTES, SITE } from "@/lib/site";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-4">
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="pointer-events-auto relative flex w-full max-w-4xl items-center justify-between rounded-full border border-white/60 bg-white/90 px-4 py-2.5 shadow-[0_12px_32px_-8px_rgba(0,102,255,0.12)] backdrop-blur-md sm:px-6 sm:py-3"
      >
        <Link
          href={ROUTES.landing}
          className="group flex items-center gap-2 transition-transform duration-200 hover:scale-105"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-brand-700 to-brand-500 text-white shadow-sm shadow-blue-500/30">
            <UsersRound className="h-5 w-5 stroke-[2.2]" />
          </span>
          <span className="font-heading text-base font-bold text-navy">{SITE.name}</span>
        </Link>

        <ul className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="transition-colors duration-200 hover:text-brand-700">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <Link
            href={ROUTES.studentHome}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#3FA0F7] to-brand-700 px-5 py-2 text-xs font-semibold text-white shadow-[0_12px_28px_-10px_rgba(10,99,224,0.7)] sm:text-sm"
          >
            Find a tutor
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 focus:outline-none md:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto absolute inset-x-4 top-20 z-50 flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white/95 p-6 text-center shadow-xl backdrop-blur-lg md:hidden"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-base font-medium text-slate-700 transition-colors hover:text-brand-700"
              >
                {item.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
