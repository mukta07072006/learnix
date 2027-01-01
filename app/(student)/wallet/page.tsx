"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";
import { useApp } from "@/components/AppStore";
import { taka } from "@/lib/format";

const AMOUNTS = [100, 200, 500];

const TYPE_LABEL = {
  recharge: "Recharge",
  booking_payment: "Session payment",
  refund: "Refund",
  no_refund: "No refund",
} as const;

export default function WalletPage() {
  const { ready, balance, wallet, recharge } = useApp();
  const [added, setAdded] = useState<number | null>(null);

  return (
    <ScreenShell
      eyebrow="Your money"
      title="Wallet"
      subtitle="Balance and history always appear together."
    >
      <section className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white">
        <p className="text-xs text-white/80">Balance</p>
        <p className="mt-1 font-heading text-3xl font-bold">
          {ready ? taka(balance) : "..."}
        </p>
        <p className="mt-1 text-[11px] text-white/70">bKash recharge · sandbox mode, no real money</p>
      </section>

      <section className="mt-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Add money
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => {
                recharge(amount);
                setAdded(amount);
              }}
              className="flex items-center justify-center gap-1 rounded-xl border border-brand-300 bg-white px-3 py-2.5 text-sm font-semibold text-brand-700 hover:border-brand-500"
            >
              <Plus className="h-3.5 w-3.5" /> {taka(amount)}
            </button>
          ))}
        </div>
        {added ? (
          <p className="mt-2 text-xs text-success">{taka(added)} added to your wallet.</p>
        ) : null}
      </section>

      <section className="mt-6">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          History
        </h2>
        {!ready ? (
          <p className="mt-3 text-sm text-ink-muted">Loading...</p>
        ) : (
          <ul className="mt-3 divide-y divide-brand-100 rounded-2xl border border-brand-100 bg-white">
            {wallet.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">
                    {TYPE_LABEL[entry.type]}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">{entry.note}</p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      entry.amount > 0
                        ? "text-success"
                        : entry.amount < 0
                          ? "text-navy"
                          : "text-ink-muted"
                    }`}
                  >
                    {entry.amount > 0 ? "+" : entry.amount < 0 ? "-" : ""}
                    {taka(Math.abs(entry.amount))}
                  </p>
                  <p className="text-[11px] text-ink-muted">Balance {taka(entry.balanceAfter)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </ScreenShell>
  );
}
