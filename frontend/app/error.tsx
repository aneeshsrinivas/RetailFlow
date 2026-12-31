"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";

export default function SystemErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md text-center space-y-5">
        <div className="relative mx-auto h-52 w-52">
          <Image
            src="/illustrations/empty-states/not-found.png"
            alt="System error"
            fill
            className="object-contain"
          />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs font-medium text-error">SYSTEM RECOVERY</p>
          <h1 className="text-2xl font-semibold text-ink">Something went wrong</h1>
          <p className="text-sm text-ink-secondary">
            {error.message || "An unexpected error occurred while rendering this screen."}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Button onClick={() => reset()}>Try Again</Button>
          <Button variant="outline" onClick={() => (window.location.href = "/cashier")}>
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
}
