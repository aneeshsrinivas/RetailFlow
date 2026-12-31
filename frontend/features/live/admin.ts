import { useRead } from "./shared";
import type { UserRole, AccountStatus } from "@/types/permission.types";
export function useUsers() {
  const q = useRead<
    {
      id: string;
      full_name: string;
      email_address: string;
      role: UserRole;
      status: AccountStatus;
      supplier_id: string;
      stores: string | null;
    }[]
  >("/admin/users", []);
  return {
    ...q,
    data: q.data.map((u) => ({
      id: u.id,
      fullName: u.full_name,
      email: u.email_address,
      role: u.role,
      status: u.status,
      supplierId: u.supplier_id,
      assignedStoreIds: u.stores?.split(",") ?? [],
      avatarInitials: u.full_name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join(""),
    })),
  };
}
export function useBranches() {
  return useRead<
    {
      id: string;
      name: string;
      code: string;
      active: boolean;
      terminals: number;
    }[]
  >("/admin/stores", []);
}
export function useLogs() {
  const q = useRead<
    {
      id: number;
      actor: string;
      event: string;
      target: string;
      at_time: string;
    }[]
  >("/admin/audit-logs", []);
  return {
    ...q,
    data: q.data.map((l) => ({
      ...l,
      action: l.event.replaceAll("_", " "),
      time: new Date(l.at_time).toLocaleString(),
      timestamp: new Date(l.at_time).toLocaleString(),
      resource: l.target,
      branch: "Organization",
      outcome: "SUCCESS",
    })),
  };
}
