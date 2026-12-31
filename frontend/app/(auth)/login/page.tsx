"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { isMockAuthEnabled, requestOtp } from "@/services/auth.service";
import type { AuthError } from "@/types/auth.types";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await requestOtp(email);
      router.push(`/verify-otp?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (err) {
      const authErr = err as AuthError;
      setError(authErr?.message ?? "Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Sign in to RetailFlow"
      subtitle="Enter your work email to receive a one-time verification code."
      illustration="/illustrations/auth/retail-store-hero.png"
      illustrationAlt="RetailFlow Store Operations"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-ink">
            Work email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@retailflow.test"
            className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm text-ink placeholder:text-ink-muted focus:border-outline-focus focus:outline-none focus:ring-2 focus:ring-outline-focus/20"
          />
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-error-container px-3 py-2 text-xs font-medium text-error-foreground">
            {error}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Sending verification code..." : "Send Verification Code"}
        </Button>
      </form>

      {isMockAuthEnabled() && (
        <div className="mt-5 rounded-md border border-outline-subtle bg-surface-variant p-3 text-xs text-ink-secondary space-y-1">
          <p className="font-medium text-ink">Development Mock Accounts (OTP: 123456)</p>
          <p className="font-mono text-[11px]">admin@retailflow.test · manager@retailflow.test</p>
          <p className="font-mono text-[11px]">cashier@retailflow.test · supplier@retailflow.test</p>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-outline-subtle space-y-3 text-center">
        <p className="text-xs text-ink-muted">Are you a new vendor partner?</p>
        <Link href="/register/supplier">
          <Button variant="outline" className="w-full">
            Register as a Supplier
          </Button>
        </Link>
      </div>
    </AuthShell>
  );
}
