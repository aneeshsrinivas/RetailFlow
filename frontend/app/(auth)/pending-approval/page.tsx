import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function PendingApprovalPage() {
  return (
    <AuthShell
      title="Pending Approval"
      subtitle="Your supplier onboarding application is currently under admin review."
      illustration="/illustrations/auth/approval-pending.png"
      illustrationAlt="Pending Approval"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Badge variant="primary">A05</Badge>
          <span className="text-xs text-ink-muted">Authentication Module</span>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Ready for Spring Boot OTP session integration (<code className="font-mono text-xs">/api/auth/*</code>).
        </p>
        <Link href="/login" className="block">
          <Button size="lg" className="w-full">Back to Sign In</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
