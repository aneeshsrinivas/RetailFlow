import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function AcceptInvitationPage() {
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
          Ready for Spring Boot OTP session integration (<code className="font-mono text-xs">/api/auth/*</code>).
        </p>
        <Link href="/login" className="block">
          <Button size="lg" className="w-full">Accept & Continue</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
