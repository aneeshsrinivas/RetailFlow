import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md text-center space-y-5">
        <div className="relative mx-auto h-52 w-52">
          <Image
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
            The screen or record you requested could not be located in this workspace.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link href="/cashier">
            <Button>Go to Dashboard</Button>
          </Link>
          <Link href="/dev/screens">
            <Button variant="outline">Screen Directory</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
