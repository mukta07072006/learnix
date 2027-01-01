import { Flag, ShieldCheck, UserCheck, Wallet } from "lucide-react";
import { ScreenShell } from "@/components/system/ScreenShell";

export const metadata = { title: "Admin" };

/**
 * Admin panel. Preview queues until the admin API is wired; the contract is
 * approvals, reports/disputes with recording access, payout release after the
 * dispute buffer, and score changes that always carry a reason.
 */
const QUEUES = [
  {
    icon: UserCheck,
    title: "Tutor applications",
    count: "3 waiting",
    detail: "NID + subject check review. Approve as provisional first.",
  },
  {
    icon: Flag,
    title: "Reports & disputes",
    count: "1 open",
    detail: "Refund fast, review the recording, then judge the teacher.",
  },
  {
    icon: Wallet,
    title: "Payouts due",
    count: "৳5,320",
    detail: "Release after the dispute buffer. Unknown outcomes reconcile first.",
  },
  {
    icon: ShieldCheck,
    title: "Reconciliation",
    count: "Balanced",
    detail: "Ledger debits = credits. Gateway settlement matched yesterday.",
  },
];

export default function AdminPage() {
  return (
    <ScreenShell
      eyebrow="Admin"
      title="Admin panel"
      subtitle="Approvals, reports and disputes. The owner runs this in v1. Preview data until the live admin API is connected."
      width="wide"
    >
      <section className="grid gap-4 sm:grid-cols-2">
        {QUEUES.map((queue) => (
          <article key={queue.title} className="soft-card rounded-[1.75rem] p-6">
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <queue.icon className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {queue.count}
              </span>
            </div>
            <h2 className="mt-4 font-heading text-lg font-bold text-navy">{queue.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{queue.detail}</p>
          </article>
        ))}
      </section>
      <p className="mt-6 text-xs leading-relaxed text-ink-muted">
        Admin actions are audit-logged. Manual money adjustments need a written
        reason and post as ledger reversals, never as edited balances.
      </p>
    </ScreenShell>
  );
}
