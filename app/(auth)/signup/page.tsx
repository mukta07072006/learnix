"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/site";

type Role = "student" | "teacher";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ok = name.trim().length > 1 && /^1[3-9]\d{8}$/.test(phone);

  return (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700">
        New here
      </p>
      <h1 className="mt-1 font-heading text-2xl font-bold text-navy">Create your account</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Students and tutors share one sign-up. Pick the role first.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2">
        {(["student", "teacher"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setRole(item)}
            className={`rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition-colors ${
              role === item
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-brand-100 bg-white text-ink-muted"
            }`}
          >
            I am a {item}
          </button>
        ))}
      </div>

      <label htmlFor="name" className="mt-4 block text-xs font-medium text-navy">
        Full name
      </label>
      <input
        id="name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError(null);
        }}
        placeholder="Your name"
        className="mt-1.5 w-full rounded-xl border border-brand-100 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-500"
      />

      <label htmlFor="phone" className="mt-3 block text-xs font-medium text-navy">
        Mobile number
      </label>
      <div className="mt-1.5 flex items-center rounded-xl border border-brand-100 bg-white focus-within:border-brand-500">
        <span className="pl-3 text-sm text-ink-muted">+880</span>
        <input
          id="phone"
          inputMode="numeric"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
            setError(null);
          }}
          placeholder="1XXXXXXXXX"
          className="w-full bg-transparent px-2 py-2.5 text-sm text-navy outline-none"
        />
      </div>

      <button
        type="button"
        onClick={() => {
          if (!ok) {
            setError("Add your name and a 10-digit mobile number.");
            return;
          }
          router.push(role === "student" ? ROUTES.studentHome : ROUTES.tutorApply);
        }}
        className="mt-4 w-full rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 text-sm font-semibold text-white"
      >
        Continue
      </button>

      {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

      <p className="mt-4 text-center text-xs text-ink-muted">
        Already have an account?{" "}
        <Link href={ROUTES.login} className="font-medium text-brand-700">
          Log in
        </Link>
      </p>
    </>
  );
}
