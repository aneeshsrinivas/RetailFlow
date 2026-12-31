"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getDefaultDashboard } from "@/lib/authorization";
import { verifyOtp } from "@/services/auth.service";
import type { AuthError } from "@/types/auth.types";

function OtpVerificationForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setSession } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const email = params.get("email") ?? "your email";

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
      subtitle={`We sent a 6-digit verification code to ${email}.`}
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

        <Button type="submit" size="lg" className="w-full" disabled={loading || code.length !== 6}>
          {loading ? "Verifying..." : "Verify & Enter Workspace"}
        </Button>

        <div className="text-center">
          <Link href="/login" className="text-xs font-medium text-primary hover:underline">
            Use a different email address
          </Link>
        </div>
      </form>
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
