"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getDefaultDashboard } from "@/lib/authorization";

export default function AccessRestrictedPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const isActive = user?.status === "ACTIVE";
  const dashboardHref = isActive ? getDefaultDashboard(user) : "/login";

  const handleSignOut = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <AuthShell
      title="Access Restricted"
      subtitle={
        user && !isActive
          ? "Your account is currently not active for workspace access. Please contact your administrator."
          : "You do not have permission to view this page with your current role."
      }
      illustration="/illustrations/auth/access-restricted.png"
      illustrationAlt="Access Restricted"
    >
      <div className="space-y-3">
        {isActive && (
          <Link href={dashboardHref} className="block">
            <Button size="lg" className="w-full">
              Return to My Workspace
            </Button>
          </Link>
        )}
        <Button variant="outline" size="lg" className="w-full" onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>
    </AuthShell>
  );
}
