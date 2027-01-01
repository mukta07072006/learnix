"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/site";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);

  const phoneOk = /^1[3-9]\d{8}$/.test(phone);
  const otpOk = /^\d{6}$/.test(otp);

  return (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700">
        Welcome back
      </p>
      <h1 className="mt-1 font-heading text-2xl font-bold text-navy">Log in with your phone</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {step === "phone"
          ? "One phone number, one OTP. No password to forget."
          : `We sent a 6-digit code to +880 ${phone}.`}
      </p>

      {step === "phone" ? (
        <div className="mt-5">
          <label htmlFor="phone" className="text-xs font-medium text-navy">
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
              if (!phoneOk) {
                setError("Enter a 10-digit number after +880.");
                return;
              }
              setStep("otp");
            }}
            className="mt-4 w-full rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Send code
          </button>

          {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

          <p className="mt-4 text-center text-xs text-ink-muted">
            New here?{" "}
            <Link href={ROUTES.signup} className="font-medium text-brand-700">
              Create an account
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-5">
          <label htmlFor="otp" className="text-xs font-medium text-navy">
            6-digit code
          </label>
          <input
            id="otp"
            inputMode="numeric"
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
              setError(null);
            }}
            placeholder="••••••"
            className="mt-1.5 w-full rounded-xl border border-brand-100 bg-white px-3 py-2.5 text-center text-lg tracking-[0.4em] text-navy outline-none focus:border-brand-500"
          />

          <button
            type="button"
            onClick={() => {
              if (!otpOk) {
                setError("Enter the 6-digit code.");
                return;
              }
              router.push(ROUTES.studentHome);
            }}
            className="mt-4 w-full rounded-full bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Log in
          </button>

          {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setOtp("");
            }}
            className="mt-3 w-full text-center text-xs text-ink-muted"
          >
            Change number
          </button>
        </div>
      )}
    </>
  );
}
