import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function SessionExpiredPage() {
  return (
    <AuthShell
      title="Session Expired"
      subtitle="Your session timed out for security. Sign in again to continue."
      illustration="/illustrations/auth/otp-verification.png"
      illustrationAlt="Session Expired"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Badge variant="primary">A07</Badge>
          <span className="text-xs text-ink-muted">Authentication Module</span>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Ready for Spring Boot OTP session integration (<code className="font-mono text-xs">/api/auth/*</code>).
        </p>
        <Link href="/login" className="block">
          <Button size="lg" className="w-full">Sign In Again</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
