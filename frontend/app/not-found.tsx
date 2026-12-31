"use client";

import NextImage from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getDefaultDashboard } from "@/lib/authorization";

export default function NotFoundPage() {
  const { user } = useAuth();
  const returnHref = user ? getDefaultDashboard(user) : "/login";
  const returnLabel = user ? "Return to Workspace" : "Back to Sign In";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md text-center space-y-5">
        <div className="relative mx-auto h-52 w-52">
          <NextImage
            src="/illustrations/empty-states/not-found.png"
            alt="Page not found"
            fill
            className="object-contain"
          />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs font-medium text-primary">ERROR 404</p>
          <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
          <p className="text-sm text-ink-secondary">
            The page or record you requested could not be located.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link href={returnHref}>
            <Button>{returnLabel}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
