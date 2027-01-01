"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Info,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useApp, type WalletEntry } from "@/components/AppStore";
import { Eyebrow } from "@/components/design/ui";
import { taka } from "@/lib/format";

const AMOUNTS = [175, 350, 500, 1000];

const ENTRY_ICON: Record<WalletEntry["type"], typeof ArrowDownLeft> = {
  recharge: ArrowDownLeft,
  booking_payment: ArrowUpRight,
  refund: RotateCcw,
  no_refund: Info,
};

/**
 * Wallet (Blueprint UX rule 6): balance and transaction history always
 * together, recharge amounts one tap away, and an honest note that live
 * bKash money is not switched on yet.
 */
export default function WalletPage() {
  const { ready, balance, wallet, recharge } = useApp();
  const [amount, setAmount] = useState<number>(350);
  const [added, setAdded] = useState<number | null>(null);

  return (
    <div className="rise-in mx-auto max-w-3xl">
      <div className="text-center">
        <Eyebrow>Wallet</Eyebrow>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Your money, <span className="text-brand-500">in the open</span>
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Every taka in and out, with the balance after each step. No hidden charges, ever.
        </p>
      </div>

      {/* Balance panel */}
      <section className="blue-panel relative mt-8 overflow-hidden rounded-[2rem] px-6 py-8 text-center text-white sm:px-8">
        <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 text-sm text-white/85">
            <Wallet className="h-4 w-4" /> Wallet balance
          </p>
          <p className="mt-2 font-heading text-5xl font-bold tracking-tight">
            {ready ? taka(balance) : "…"}
          </p>
          <p className="mt-2 text-xs text-white/75">
            Enough for {ready ? Math.floor(balance / 175) : "…"} full sessions · first session
            with a teacher is {taka(87)}
          </p>

          <div className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2">
            {AMOUNTS.map((value) => {
              const active = amount === value;
              return (
                <button
                  key={value}
                  aria-pressed={active}
                  onClick={() => {
                    setAmount(value);
                    setAdded(null);
                  }}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold ring-1 transition ${
                    active
                      ? "bg-white text-brand-700 ring-white"
                      : "bg-white/15 text-white ring-white/35 backdrop-blur hover:bg-white/25"
                  }`}
                >
                  {taka(value)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              recharge(amount);
              setAdded(amount);
            }}
            className="mt-5 rounded-full bg-navy px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-black disabled:opacity-50"
          >
            Add {taka(amount)} with bKash
          </button>
          {added ? (
            <p className="mt-3 text-sm font-medium text-white" role="status">
              {taka(added)} added to your wallet.
            </p>
          ) : null}
          <p className="mx-auto mt-4 max-w-md text-[11px] leading-relaxed text-white/70">
            Sandbox preview: live bKash payments are not switched on yet, so this adds beta test
            credit only. No real money moves.
          </p>
        </div>
      </section>

      {/* History, always with the balance */}
      <section className="soft-card mt-4 rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-navy">Transaction history</h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-success" /> Ledger-backed
          </span>
        </div>

        {!ready ? (
          <div className="mt-4 space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-brand-50" />
            ))}
          </div>
        ) : wallet.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-surface px-4 py-6 text-center text-sm text-ink-muted">
            No transactions yet. Your first recharge will appear here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-brand-50">
            {wallet.map((entry) => {
              const Icon = ENTRY_ICON[entry.type];
              const credit = entry.amount > 0;
              return (
                <li key={entry.id} className="flex items-center gap-3 py-3.5">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      credit
                        ? "bg-success/10 text-success"
                        : entry.amount < 0
                          ? "bg-brand-50 text-brand-700"
                          : "bg-slate-100 text-ink-muted"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-navy">{entry.note}</span>
                    <span className="block text-xs text-ink-muted">
                      {new Date(entry.createdAt).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      · Balance {taka(entry.balanceAfter)}
                    </span>
                  </span>
                  <span
                    className={`font-heading text-base font-bold ${
                      credit ? "text-success" : entry.amount < 0 ? "text-navy" : "text-ink-muted"
                    }`}
                  >
                    {entry.amount === 0
                      ? taka(0)
                      : `${credit ? "+" : "−"}${taka(Math.abs(entry.amount))}`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="mt-5 text-center text-xs leading-relaxed text-ink-muted">
        Refunds land back in this wallet. Teacher payouts release after a short dispute buffer —
        terms are published and never changed silently.
      </p>
    </div>
  );
}
