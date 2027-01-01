"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Check,
  Flag,
  PlayCircle,
  ReceiptText,
  Scale,
  ShieldCheck,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { Avatar, Eyebrow, EmptyState, Logo, PageHeader } from "@/components/design/ui";
import { ROUTES } from "@/lib/site";

/**
 * Admin panel, redesigned from zero.
 * Preview data + local state until the admin API is connected. Every action
 * appends to the audit log below, mirroring the real contract: approvals,
 * refund-then-judge disputes, score changes with a reason, payout release
 * after the dispute buffer, daily reconciliation.
 */

type ApplicantStatus = "waiting" | "provisional" | "rejected";
interface Applicant {
  id: string;
  name: string;
  credential: string;
  subjects: string;
  nid: string;
  check: string;
  status: ApplicantStatus;
}

type ReportStatus = "open" | "refunded" | "resolved";
interface Report {
  id: string;
  title: string;
  detail: string;
  teacher: string;
  amount: number;
  status: ReportStatus;
}

interface Payout {
  id: string;
  teacher: string;
  detail: string;
  amount: number;
  releasable: string;
  released: boolean;
}

const INITIAL_APPLICANTS: Applicant[] = [
  { id: "a1", name: "Tanvir Ahmed", credential: "CUET ME, 3rd year", subjects: "HSC Physics · Math", nid: "NID on file", check: "Subject check 9/10", status: "waiting" },
  { id: "a2", name: "Farhana Islam", credential: "CU Chemistry, MSc", subjects: "HSC Chemistry", nid: "NID on file", check: "Subject check 10/10", status: "waiting" },
  { id: "a3", name: "Rifat Chowdhury", credential: "HSC tutor, 4 years", subjects: "HSC Math", nid: "NID blurry — re-upload asked", check: "Subject check 7/10", status: "waiting" },
];

const INITIAL_REPORTS: Report[] = [
  {
    id: "r1",
    title: "“Teacher joined 12 minutes late”",
    detail: "HSC Physics · Waves. Student waited in the room, session ran short.",
    teacher: "Nabil Hasan",
    amount: 175,
    status: "open",
  },
  {
    id: "r2",
    title: "“Went too fast, did not get it”",
    detail: "HSC Chemistry · Mole concept. First session, money-back guarantee applies.",
    teacher: "Sadia Rahman",
    amount: 87,
    status: "open",
  },
];

const INITIAL_PAYOUTS: Payout[] = [
  { id: "p1", teacher: "Nabil Hasan", detail: "20 sessions · buffer cleared", amount: 2660, releasable: "Releasable now", released: false },
  { id: "p2", teacher: "Sadia Rahman", detail: "20 sessions · buffer cleared", amount: 2660, releasable: "Releasable now", released: false },
  { id: "p3", teacher: "Arif Chowdhury", detail: "8 sessions · in dispute window", amount: 1064, releasable: "Releases in 31 hours", released: false },
];

function TopBar() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-5">
      <div className="glass-card mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2">
        <Link href={ROUTES.landing} aria-label="Learnix home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <span className="rounded-full bg-brand-50 px-4 py-2 font-semibold text-brand-700">Admin</span>
          <span className="ml-1 rounded-full bg-warning/10 px-3 py-1.5 text-[11px] font-semibold text-warning">
            Preview data
          </span>
        </nav>
      </div>
    </header>
  );
}

export default function AdminPage() {
  const [applicants, setApplicants] = useState(INITIAL_APPLICANTS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [payouts, setPayouts] = useState(INITIAL_PAYOUTS);
  const [audit, setAudit] = useState<string[]>([
    "Reconciliation balanced: ledger debits = credits, gateway settlement matched.",
  ]);
  const [scoreTeacher, setScoreTeacher] = useState("Nabil Hasan");
  const [scoreDelta, setScoreDelta] = useState("-2");
  const [scoreReason, setScoreReason] = useState("");
  const [scoreError, setScoreError] = useState<string | null>(null);

  const log = (entry: string) => setAudit((prev) => [entry, ...prev]);

  const waiting = applicants.filter((a) => a.status === "waiting").length;
  const openReports = reports.filter((r) => r.status === "open").length;
  const duePayouts = useMemo(
    () => payouts.filter((p) => !p.released).reduce((sum, p) => sum + p.amount, 0),
    [payouts]
  );

  const decideApplicant = (applicant: Applicant, status: ApplicantStatus) => {
    setApplicants((prev) => prev.map((a) => (a.id === applicant.id ? { ...a, status } : a)));
    log(
      status === "provisional"
        ? `Approved ${applicant.name} as provisional (5-session cap).`
        : `Rejected application from ${applicant.name}.`
    );
  };

  const decideReport = (report: Report, status: ReportStatus) => {
    setReports((prev) => prev.map((r) => (r.id === report.id ? { ...r, status } : r)));
    log(
      status === "refunded"
        ? `Refunded ৳${report.amount} to student wallet (reversal journal). Teacher ${report.teacher} not penalised yet — recording review next.`
        : `Resolved report on ${report.teacher} without refund after recording review.`
    );
  };

  const releasePayout = (payout: Payout) => {
    setPayouts((prev) => prev.map((p) => (p.id === payout.id ? { ...p, released: true } : p)));
    log(`Released payout ৳${payout.amount.toLocaleString("en-US")} to ${payout.teacher} via bKash (idempotent).`);
  };

  const applyScore = () => {
    const delta = Number(scoreDelta);
    if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 20) {
      setScoreError("Delta must be a whole number between -20 and 20, not zero.");
      return;
    }
    if (scoreReason.trim().length < 8) {
      setScoreError("A written reason is required — the teacher sees it verbatim.");
      return;
    }
    setScoreError(null);
    log(`Score ${delta > 0 ? "+" : ""}${delta} for ${scoreTeacher}: “${scoreReason.trim()}”`);
    setScoreReason("");
  };

  const stats = [
    { icon: UserCheck, label: "Tutor applications", value: `${waiting} waiting`, featured: false },
    { icon: Flag, label: "Reports & disputes", value: `${openReports} open`, featured: true },
    { icon: Wallet, label: "Payouts pending", value: `৳${duePayouts.toLocaleString("en-US")}`, featured: false },
    { icon: Scale, label: "Reconciliation", value: "Balanced", featured: false },
  ];

  return (
    <div className="min-h-dvh bg-surface pb-20">
      <TopBar />
      <main className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="rise-in">
          <PageHeader
            eyebrow="Admin"
            title="Run Learnix,"
            accent="fairly"
            sub="Approvals, disputes, payouts and reconciliation. Preview data — actions update this page only until the admin API is connected."
          />
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className={
                stat.featured
                  ? "blue-panel relative overflow-hidden rounded-[1.75rem] p-6 text-white lg:-translate-y-2"
                  : "soft-card rounded-[1.75rem] p-6"
              }
            >
              {stat.featured ? (
                <div aria-hidden className="blue-grid pointer-events-none absolute inset-0" />
              ) : null}
              <div className="relative">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${
                    stat.featured ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  <stat.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-heading text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className={`mt-1 text-xs font-medium ${stat.featured ? "text-white/85" : "text-ink-muted"}`}>
                  {stat.label}
                </p>
              </div>
            </article>
          ))}
        </section>

        {/* Approvals */}
        <section className="soft-card mt-6 rounded-[2rem] p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Eyebrow>Tutor approvals</Eyebrow>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
                Review, then approve as <span className="text-brand-500">provisional</span>
              </h2>
              <p className="mt-1.5 max-w-lg text-sm text-ink-muted">
                NID is admin-only behind expiring links. Nobody starts at full
                status — the 5-session cap comes first.
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
              {waiting} waiting
            </span>
          </div>

          {waiting === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="Queue clear"
                body="Every application has a decision. New applications will appear here with NID and subject-check results."
              />
            </div>
          ) : null}

          <ul className="mt-6 space-y-3">
            {applicants.map((applicant) => (
              <li
                key={applicant.id}
                className={`flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-surface px-5 py-4 ${
                  applicant.status !== "waiting" ? "opacity-60" : ""
                }`}
              >
                <Avatar name={applicant.name} />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-base font-bold text-navy">{applicant.name}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {applicant.credential} · {applicant.subjects}
                    <br />
                    {applicant.nid} · {applicant.check}
                  </p>
                </div>
                {applicant.status === "waiting" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => decideApplicant(applicant, "provisional")}
                      className="btn-primary px-5 py-2.5 text-sm"
                    >
                      <Check className="h-4 w-4" /> Approve provisional
                    </button>
                    <button
                      type="button"
                      onClick={() => decideApplicant(applicant, "rejected")}
                      className="btn-ghost px-5 py-2.5 text-sm"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </div>
                ) : (
                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      applicant.status === "provisional"
                        ? "bg-success/10 text-success"
                        : "bg-danger/10 text-danger"
                    }`}
                  >
                    {applicant.status === "provisional" ? "Provisional · cap 5" : "Rejected"}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Disputes + score adjustment */}
        <section className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <article className="soft-card rounded-[2rem] p-5 sm:p-8">
            <Eyebrow>Reports & disputes</Eyebrow>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
              Refund first, <span className="text-brand-500">then judge</span>
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-ink-muted">
              Goodwill refund is cheap; trust is not. Check the recording before
              any teacher penalty — if they genuinely tried, the teacher is not
              penalised and is told why.
            </p>

            <ul className="mt-6 space-y-3">
              {reports.map((report) => (
                <li key={report.id} className="rounded-[1.5rem] bg-surface px-5 py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-heading text-base font-bold text-navy">{report.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {report.detail}
                        <br />
                        Teacher: {report.teacher} · Paid ৳{report.amount}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                        report.status === "open"
                          ? "bg-warning/10 text-warning"
                          : report.status === "refunded"
                            ? "bg-brand-50 text-brand-700"
                            : "bg-success/10 text-success"
                      }`}
                    >
                      {report.status === "open" ? "Open" : report.status === "refunded" ? "Refunded" : "Resolved"}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled
                      title="Recording access connects with the video provider"
                      className="btn-ghost cursor-not-allowed px-4 py-2 text-xs opacity-60"
                    >
                      <PlayCircle className="h-4 w-4" /> Recording (preview)
                    </button>
                    {report.status === "open" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => decideReport(report, "refunded")}
                          className="btn-primary px-4 py-2 text-xs"
                        >
                          Refund ৳{report.amount} to wallet
                        </button>
                        <button
                          type="button"
                          onClick={() => decideReport(report, "resolved")}
                          className="btn-ghost px-4 py-2 text-xs"
                        >
                          Resolve without refund
                        </button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="soft-card rounded-[2rem] p-5 sm:p-8">
            <Eyebrow>Score adjustment</Eyebrow>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
              Every change needs a <span className="text-brand-500">reason</span>
            </h2>
            <div className="mt-5 space-y-4">
              <label className="block text-xs font-semibold text-navy">
                Teacher
                <select
                  value={scoreTeacher}
                  onChange={(event) => setScoreTeacher(event.target.value)}
                  className="field mt-1.5"
                >
                  {["Nabil Hasan", "Sadia Rahman", "Arif Chowdhury", "Tanvir Ahmed"].map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-semibold text-navy">
                Delta (points)
                <input
                  value={scoreDelta}
                  onChange={(event) => setScoreDelta(event.target.value)}
                  inputMode="numeric"
                  className="field mt-1.5"
                />
              </label>
              <label className="block text-xs font-semibold text-navy">
                Reason (teacher sees this verbatim)
                <textarea
                  value={scoreReason}
                  onChange={(event) => setScoreReason(event.target.value)}
                  rows={3}
                  placeholder="e.g. Missed session on 5 Aug, no dispute filed"
                  className="field mt-1.5 resize-none"
                />
              </label>
              {scoreError ? (
                <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                  {scoreError}
                </p>
              ) : null}
              <button type="button" onClick={applyScore} className="btn-primary w-full px-6 py-3.5 text-sm">
                Apply with reason
              </button>
            </div>
          </article>
        </section>

        {/* Payouts + reconciliation/audit */}
        <section className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <article className="soft-card rounded-[2rem] p-5 sm:p-8">
            <Eyebrow>Payout release</Eyebrow>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
              After the <span className="text-brand-500">dispute buffer</span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Each payout is idempotent. An unknown gateway outcome is reconciled
              first — never blind-retried into a double payout.
            </p>
            <ul className="mt-6 space-y-3">
              {payouts.map((payout) => {
                const ready = payout.releasable === "Releasable now" && !payout.released;
                return (
                  <li
                    key={payout.id}
                    className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-surface px-5 py-4"
                  >
                    <Avatar name={payout.teacher} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-navy">{payout.teacher}</p>
                      <p className="text-xs text-ink-muted">
                        {payout.detail} · {payout.released ? "Released" : payout.releasable}
                      </p>
                    </div>
                    <span className="font-heading text-base font-bold text-navy">
                      ৳{payout.amount.toLocaleString("en-US")}
                    </span>
                    {payout.released ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
                        <BadgeCheck className="h-3.5 w-3.5" /> Paid
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => releasePayout(payout)}
                        className={ready ? "btn-primary px-4 py-2 text-xs" : "btn-ghost cursor-not-allowed px-4 py-2 text-xs opacity-50"}
                      >
                        Release
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </article>

          <article className="soft-card rounded-[2rem] p-5 sm:p-8">
            <Eyebrow>Reconciliation & audit</Eyebrow>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy">
              Money that <span className="text-brand-500">adds up</span>
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-[1.5rem] bg-surface px-4 py-5">
                <ReceiptText className="mx-auto h-5 w-5 text-brand-500" />
                <p className="mt-2 font-heading text-lg font-bold text-navy">Debits = Credits</p>
                <p className="mt-1 text-xs text-ink-muted">Every journal balances before commit</p>
              </div>
              <div className="rounded-[1.5rem] bg-surface px-4 py-5">
                <ShieldCheck className="mx-auto h-5 w-5 text-success" />
                <p className="mt-2 font-heading text-lg font-bold text-navy">Settlement matched</p>
                <p className="mt-1 text-xs text-ink-muted">Gateway vs intents, checked daily</p>
              </div>
            </div>
            <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Audit log (this preview session)
            </h3>
            <ul className="mt-3 space-y-2.5">
              {audit.map((entry, index) => (
                <li key={`${entry}-${index}`} className="flex gap-2.5 text-sm leading-relaxed text-ink-muted">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  {entry}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-ink-muted">
              In production every admin action writes an append-only audit row.
              Manual money adjustments post as ledger reversals with a reason —
              balances are never edited directly.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
