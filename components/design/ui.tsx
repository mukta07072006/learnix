import type { ReactNode } from "react";
import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";

/** Shared Learnix design primitives (reference blue-glass system). */

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <span className={`eyebrow-pill${light ? " eyebrow-pill-light" : ""}`}>{children}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  after,
  sub,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  after?: string;
  sub?: string;
}) {
  return (
    <div className="text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-bold leading-[1.15] tracking-tight text-navy sm:text-4xl">
        {title} <span className="text-brand-500">{accent}</span>
        {after ? ` ${after}` : ""}
      </h2>
      {sub ? <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">{sub}</p> : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  accent,
  sub,
  action,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-navy sm:text-4xl">
          {title}
          {accent ? <span className="text-brand-500"> {accent}</span> : null}
        </h1>
        {sub ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  const cls =
    size === "lg"
      ? "h-16 w-16 text-xl"
      : size === "sm"
        ? "h-9 w-9 text-xs"
        : "h-12 w-12 text-sm";
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-300 via-brand-500 to-brand-700 font-heading font-bold text-white shadow-[0_12px_24px_-12px_rgba(0,102,255,.8)] ring-2 ring-white ${cls}`}
    >
      {initials}
    </span>
  );
}

export function VerifiedName({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {name}
      <BadgeCheck aria-label="Verified teacher" className="h-4 w-4 shrink-0 fill-brand-500 text-white" />
    </span>
  );
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-navy">
      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
      {value.toFixed(1)}
      {count !== undefined ? <span className="font-normal text-ink-muted">({count})</span> : null}
    </span>
  );
}

export function AvailabilityDot({ available }: { available: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        available ? "bg-success/10 text-success" : "bg-slate-100 text-ink-muted"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${available ? "bg-success" : "bg-slate-400"}`} />
      {available ? "Available now" : "Book a slot"}
    </span>
  );
}

export function PrimaryLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`btn-primary px-6 py-3 text-sm ${className}`}>
      {children}
    </Link>
  );
}

export function GhostLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`btn-ghost px-6 py-3 text-sm ${className}`}>
      {children}
    </Link>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="soft-card rounded-[1.75rem] border-dashed px-6 py-12 text-center">
      <p className="font-heading text-lg font-bold text-navy">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">{body}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-heading text-base font-bold text-white shadow-[0_10px_20px_-8px_rgba(0,102,255,.9)] ring-1 ring-white/40">
        L
      </span>
      <span className={`font-heading text-lg font-bold tracking-tight ${light ? "text-white" : "text-navy"}`}>
        Learnix
      </span>
    </span>
  );
}
