"use client";

import { useAuthContext } from "@/components/auth/AuthProvider";
import {
  canAccessRoute,
  canAccessStore,
  canAccessSupplier,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from "@/lib/authorization";
import type { Permission } from "@/types/permission.types";

export function usePermission() {
  const { user } = useAuthContext();
  return {
    can: (p: Permission) => hasPermission(user, p),
    canAny: (ps: readonly Permission[]) => hasAnyPermission(user, ps),
    canAll: (ps: readonly Permission[]) => hasAllPermissions(user, ps),
    canRoute: (path: string) => canAccessRoute(user, path),
    canStore: (storeId: string) => canAccessStore(user, storeId),
    canSupplier: (supplierId: string) => canAccessSupplier(user, supplierId),
  };
}
