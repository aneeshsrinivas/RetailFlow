import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function SupplierRegistrationPage() {
  return (
    <AuthShell
      title="Supplier Registration"
      subtitle="Apply to become an approved RetailFlow supplier partner."
      illustration="/illustrations/auth/supplier-registration.png"
      illustrationAlt="Supplier Registration"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Badge variant="primary">A03</Badge>
          <span className="text-xs text-ink-muted">Authentication Module</span>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Ready for Spring Boot OTP session integration (<code className="font-mono text-xs">/api/auth/*</code>).
        </p>
        <Link href="/pending-approval" className="block">
          <Button size="lg" className="w-full">Submit Application</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
