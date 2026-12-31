import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PermissionMatrix } from "@/features/admin/components/PermissionMatrix";

export default function RolesPermissionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Roles & Access Control
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review what each role can access and manage across RetailFlow.
          </p>
        </div>
        <Link href="/admin/users">
          <Button variant="outline">
            <span className="material-symbols-outlined text-[18px]">group</span>
            Manage Users
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-outline-subtle bg-surface-variant px-4 py-2.5 text-xs text-ink-secondary">
        <span className="material-symbols-outlined text-[16px] text-ink-muted">
          lock
        </span>
        <span>
          Role permissions are predefined. You can assign roles from User Management.
        </span>
      </div>

      <PermissionMatrix />
    </div>
  );
}
