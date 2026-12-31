import type { UserRole } from "@/types/permission.types";

export const APPLICATION_ROLES: readonly UserRole[] = [
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "SUPPLIER",
] as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrator",
  MANAGER: "Store Manager",
  CASHIER: "Cashier",
  SUPPLIER: "Supplier",
};

export const ROLE_DEFAULT_ROUTES: Record<UserRole, string> = {
  ADMIN: "/admin",
  MANAGER: "/manager",
  CASHIER: "/cashier",
  SUPPLIER: "/supplier",
};
