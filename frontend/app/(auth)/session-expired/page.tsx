"use client";

import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";

export default function SessionExpiredPage() {
  return (
    <AuthShell
      title="Session Expired"
      subtitle="Your session timed out due to inactivity. Please sign in again to continue securely."
      illustration="/illustrations/auth/otp-verification.png"
      illustrationAlt="Session Expired"
    >
      <div className="space-y-3">
        <Link href="/login" className="block">
          <Button size="lg" className="w-full">
            Sign In Again
          </Button>
        </Link>
      </div>
    </AuthShell>
  );
}
