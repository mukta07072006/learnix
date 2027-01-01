"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Phone, Users } from "lucide-react";
import { Eyebrow } from "@/components/design/ui";
import { ROUTES } from "@/lib/site";

type Role = "student" | "teacher";

const ROLES: {
  id: Role;
  icon: typeof GraduationCap;
  title: string;
  body: string;
}[] = [
  {
    id: "student",
    icon: GraduationCap,
    title: "I am a student",
    body: "Book a verified teacher for one topic. First session ৳87.",
  },
  {
    id: "teacher",
    icon: Users,
    title: "I am a teacher",
    body: "Teach your topics, earn ৳133 per session, fair published terms.",
  },
];

/**
 * Signup: pick a role, name + phone, then route to the student home or the
 * tutor application. Phone OTP verification happens at login.
 */
export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ok = name.trim().length > 1 && /^1[3-9]\d{8}$/.test(phone);

  return (
    <>
      <Eyebrow>New here</Eyebrow>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-navy">
        Create your <span className="text-brand-500">account</span>
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Students and teachers share one sign-up. Pick your role first.
      </p>

      <form
        className="mt-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!ok) {
            setError("Add your name and a 10-digit mobile number after +880.");
            return;
          }
          router.push(role === "student" ? ROUTES.studentHome : ROUTES.tutorApply);
        }}
      >
        <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Account role">
          {ROLES.map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRole(item.id)}
                className={`rounded-[1.25rem] border p-4 text-left transition ${
                  active
                    ? "border-transparent bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_16px_32px_-16px_rgba(0,102,255,.8)]"
                    : "soft-card text-navy hover:border-brand-300"
                }`}
              >
                <item.icon className={`h-5 w-5 ${active ? "text-white" : "text-brand-500"}`} />
                <span className="mt-2.5 block font-heading text-sm font-bold">{item.title}</span>
                <span
                  className={`mt-1 block text-[11px] leading-relaxed ${
                    active ? "text-white/85" : "text-ink-muted"
                  }`}
                >
                  {item.body}
                </span>
              </button>
            );
          })}
        </div>

        <label htmlFor="name" className="mt-5 block text-xs font-semibold text-navy">
          Full name
        </label>
        <input
          id="name"
          autoComplete="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="Your name"
          className="field mt-1.5"
        />

        <label htmlFor="phone" className="mt-4 block text-xs font-semibold text-navy">
          Mobile number
        </label>
        <div className="field mt-1.5 flex items-center gap-2 !py-0 focus-within:border-brand-500">
          <Phone aria-hidden className="h-4 w-4 shrink-0 text-brand-500" />
          <span className="text-sm font-medium text-ink-muted">+880</span>
          <input
            id="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
              setError(null);
            }}
            placeholder="1XXXXXXXXX"
            className="w-full bg-transparent py-3.5 text-sm text-navy outline-none placeholder:text-slate-400"
          />
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          We will verify this number with a one-time code. No password needed.
        </p>

        {error ? (
          <p role="alert" className="mt-3 rounded-2xl bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn-primary mt-5 w-full px-5 py-3.5 text-sm">
          {role === "student" ? "Continue as student" : "Continue as teacher"}
        </button>

        <p className="mt-5 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link href={ROUTES.login} className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </>
  );
}
