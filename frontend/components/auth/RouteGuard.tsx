"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthContext } from "./AuthProvider";
import { canAccessRoute, getDefaultDashboard } from "@/lib/authorization";

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthContext();
  const pathname = usePathname();
  const router = useRouter();

  const allowed = !isLoading && canAccessRoute(user, pathname);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      if (!canAccessRoute(null, pathname)) {
        const next = encodeURIComponent(pathname);
        router.replace(`/login?next=${next}`);
      }
      return;
    }

    if (user.status !== "ACTIVE") {
      const target = getDefaultDashboard(user);
      if (pathname !== target) {
        router.replace(target);
      }
      return;
    }

    if (!canAccessRoute(user, pathname)) {
      router.replace("/access-restricted");
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-2">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs font-medium text-ink-muted">
            Verifying workspace access...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
