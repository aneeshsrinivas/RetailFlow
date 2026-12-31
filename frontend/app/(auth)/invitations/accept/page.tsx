"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/services/api-client";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function AcceptInvitationPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Confirm your email to continue with your invitation.");

  async function accept() {
    if (busy) return;
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (!token) {
      setMessage("Open the complete link from your invitation email.");
      return;
    }
    setBusy(true);
    try {
      const result = await apiRequest<{ status: string }>("/onboarding/accept", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      router.replace(result.status === "PENDING_APPROVAL" ? "/pending-approval" : "/login");
    } catch {
      setMessage("Unable to confirm. Check your connection or request a fresh invitation.");
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Accept Invitation"
      subtitle="Activate your RetailFlow account and confirm your assigned role."
      illustration="/illustrations/auth/retail-store-hero.png"
      illustrationAlt="Accept Invitation"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Badge variant="primary">A04</Badge>
          <span className="text-xs text-ink-muted">Authentication Module</span>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          <span role="status">{message}</span>
        </p>
        <div className="block">
          <Button size="lg" className="w-full" disabled={busy} onClick={accept}>{busy ? "Confirming..." : "Accept & Continue"}</Button>
        </div>
      </div>
    </AuthShell>
  );
}
