"use client";

import { useAuthContext } from "./AuthProvider";
import { hasAllPermissions, hasAnyPermission } from "@/lib/authorization";
import type { Permission } from "@/types/permission.types";

export function PermissionGuard({
  permission,
  anyOf,
  allOf,
  fallback = null,
  children,
}: {
  permission?: Permission;
  anyOf?: readonly Permission[];
  allOf?: readonly Permission[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user } = useAuthContext();

  if (permission && !hasAllPermissions(user, [permission])) return <>{fallback}</>;
  if (anyOf && !hasAnyPermission(user, anyOf)) return <>{fallback}</>;
  if (allOf && !hasAllPermissions(user, allOf)) return <>{fallback}</>;

  return <>{children}</>;
}
