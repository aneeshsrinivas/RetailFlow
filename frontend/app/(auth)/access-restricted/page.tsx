import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function AccessRestrictedPage() {
  return (
    <AuthShell
      title="Access Restricted"
      subtitle="You do not have permission to view this workspace resource."
      illustration="/illustrations/auth/access-restricted.png"
      illustrationAlt="Access Restricted"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Badge variant="primary">A06</Badge>
          <span className="text-xs text-ink-muted">Authentication Module</span>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Ready for Spring Boot OTP session integration (<code className="font-mono text-xs">/api/auth/*</code>).
        </p>
        <Link href="/cashier" className="block">
          <Button size="lg" className="w-full">Return to Dashboard</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
