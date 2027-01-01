"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { Eyebrow } from "@/components/design/ui";
import { ROUTES } from "@/lib/site";

/**
 * Phone OTP login. Wiring preserved: POST /api/auth/otp/request, then
 * /api/auth/otp/verify; when SMS is not configured the API returns
 * SERVICE_NOT_CONFIGURED and we say so honestly and offer the demo flow.
 */
export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  async function requestOtp() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+880${phone}` }),
      });
      if (res.ok) {
        setStep("otp");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        error?: { code?: string; message?: string };
      };
      if (data.error?.code === "SERVICE_NOT_CONFIGURED") {
        // SMS login is not live yet: be explicit, offer the demo flow.
        setDemoMode(true);
        setStep("otp");
        return;
      }
      setError(data.error?.message ?? "Could not send the code. Try again.");
    } catch {
      setError("Network problem. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    if (demoMode) {
      router.push(ROUTES.studentHome);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+880${phone}`, code: otp }),
      });
      if (res.ok) {
        router.push(ROUTES.studentHome);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      setError(data.error?.message ?? "Wrong code. Check and try again.");
    } catch {
      setError("Network problem. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const phoneOk = /^1[3-9]\d{8}$/.test(phone);
  const otpOk = /^\d{6}$/.test(otp);

  return (
    <>
      <Eyebrow>Welcome back</Eyebrow>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-navy">
        Log in with your <span className="text-brand-500">phone</span>
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {step === "phone"
          ? "One phone number, one OTP. No password to forget."
          : demoMode
            ? "SMS login is not live yet, so no code was sent. Enter any 6 digits to explore the demo."
            : `We sent a 6-digit code to +880 ${phone}.`}
      </p>

      {step === "phone" ? (
        <form
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (!phoneOk) {
              setError("Enter a 10-digit number after +880.");
              return;
            }
            void requestOtp();
          }}
        >
          <label htmlFor="phone" className="text-xs font-semibold text-navy">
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

          {error ? (
            <p role="alert" className="mt-3 rounded-2xl bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={busy} className="btn-primary mt-5 w-full px-5 py-3.5 text-sm">
            {busy ? "Sending…" : "Send code"}
          </button>

          <p className="mt-5 text-center text-sm text-ink-muted">
            New here?{" "}
            <Link href={ROUTES.signup} className="font-semibold text-brand-700 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      ) : (
        <form
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (!otpOk) {
              setError("Enter the 6-digit code.");
              return;
            }
            void verifyOtp();
          }}
        >
          {demoMode ? (
            <p className="mb-4 rounded-2xl bg-warning/10 px-4 py-3 text-xs leading-relaxed text-navy">
              Demo mode: SMS login is not connected yet. Any 6 digits will take
              you into the demo — no real account is created.
            </p>
          ) : null}

          <label htmlFor="otp" className="text-xs font-semibold text-navy">
            6-digit code
          </label>
          <input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
              setError(null);
            }}
            placeholder="••••••"
            className="field mt-1.5 text-center font-heading text-xl font-bold tracking-[0.45em]"
          />

          {error ? (
            <p role="alert" className="mt-3 rounded-2xl bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={busy} className="btn-primary mt-5 w-full px-5 py-3.5 text-sm">
            {busy ? "Checking…" : demoMode ? "Continue to demo" : "Log in"}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setOtp("");
              setError(null);
            }}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-center text-sm font-medium text-ink-muted transition-colors hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" /> Change number
          </button>
        </form>
      )}
    </>
  );
}
