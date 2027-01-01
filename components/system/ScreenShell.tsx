import type { ReactNode } from "react";

interface ScreenShellProps {
  eyebrow?: string;
  /** Omit when the screen renders its own heading (for example a profile card). */
  title?: string;
  subtitle?: string;
  /** Blueprint "must contain" list for this screen. Remove when built. */
  planned?: readonly string[];
  /** "wide" for dashboards, "default" for reading screens. */
  width?: "default" | "wide";
  children?: ReactNode;
}

/** Mobile-first page frame. Same padding and type scale on every screen. */
export function ScreenShell({
  eyebrow,
  title,
  subtitle,
  planned = [],
  width = "default",
  children,
}: ScreenShellProps) {
  return (
    <main
      className={`mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10 ${
        width === "wide" ? "max-w-6xl" : "max-w-4xl"
      }`}
    >
      {eyebrow ? (
        <span className="eyebrow-pill">{eyebrow}</span>
      ) : null}

      {title ? (
        <h1 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-navy sm:text-4xl">
          {title}
        </h1>
      ) : null}

      {subtitle ? <p className="mt-2 text-sm leading-relaxed text-ink-muted">{subtitle}</p> : null}

      {children ? <div className="mt-6">{children}</div> : null}

      {planned.length > 0 ? (
        <section className="mt-8 soft-card rounded-[1.75rem] p-5 sm:p-6">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Must contain
          </h2>
          <ul className="mt-3 space-y-1.5">
            {planned.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-navy">
                <span aria-hidden className="text-brand-500">
                  &bull;
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
