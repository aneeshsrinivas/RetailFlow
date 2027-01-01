"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getDefaultDashboard } from "@/lib/authorization";
import { requestOtp, verifyOtp } from "@/services/auth.service";
import type { AuthError } from "@/types/auth.types";

function OtpVerificationForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setSession } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const email = params.get("email") ?? "your email";

  const [cooldown, setCooldown] = useState(60);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(
      () => setCooldown((n) => Math.max(0, n - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);
  const resend = async () => {
    if (loading || cooldown || !params.get("email")) return;
    setLoading(true);
    setError(null);
    setNotice("");
    try {
      await requestOtp(email);
      setCode("");
      setCooldown(60);
      setNotice("If your account is active, check for a new code.");
    } catch {
      setError("Could not send a new code. Try again later.");
    } finally {
      setLoading(false);
    }
  };
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await verifyOtp(code);
      setSession(session);
      router.replace(getDefaultDashboard(session.user));
    } catch (err) {
      const authErr = err as AuthError;
      setError(authErr?.message ?? "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Check your email"
      subtitle={`If ${email} belongs to an active account, check your inbox for a six-digit code.`}
      illustration="/illustrations/auth/otp-verification.png"
      illustrationAlt="OTP Verification"
    >
      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="otp" className="block text-sm font-medium text-ink">
            6-digit code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="h-12 w-full rounded-md border border-outline bg-surface px-4 text-center font-mono text-xl tracking-[0.5em] text-ink focus:border-outline-focus focus:outline-none focus:ring-2 focus:ring-outline-focus/20"
          />
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-error-container px-3 py-2 text-xs font-medium text-error-foreground">
            {error}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={loading || code.length !== 6}
        >
          {loading ? "Verifying..." : "Verify & Enter Workspace"}
        </Button>

        <div className="text-center">
          <button
            type="button"
            className="text-xs text-primary disabled:text-ink-muted"
            disabled={!!cooldown || loading || !params.get("email")}
            onClick={resend}
          >
            {cooldown ? "Resend in " + cooldown + "s" : "Resend code"}
          </button>
          <p role="status" className="text-xs">
            {notice}
          </p>
          <Link
            href="/login"
            className="text-xs font-medium text-primary hover:underline"
          >
            Use a different email address
          </Link>
        </div>
      </form>
      <p className="mt-4 text-sm text-ink-secondary">
        No code? Staff must accept their invitation first. Suppliers must verify
        their email and receive approval.{" "}
        <Link
          href="/register/supplier"
          className="text-primary hover:underline"
        >
          Register as a supplier
        </Link>
      </p>
    </AuthShell>
  );
}

export default function OtpVerificationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <OtpVerificationForm />
    </Suspense>
  );
}
