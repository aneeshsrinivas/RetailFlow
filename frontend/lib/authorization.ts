import { ROLE_DEFAULT_ROUTES } from "@/config/roles";
import { matchRouteRule } from "@/config/route-access";
import type { AuthenticatedUser } from "@/types/auth.types";
import type { Permission } from "@/types/permission.types";

export function isActiveUser(user: AuthenticatedUser | null): user is AuthenticatedUser {
  return Boolean(user && user.status === "ACTIVE");
}

export function hasPermission(
  user: AuthenticatedUser | null,
  permission: Permission
): boolean {
  if (!isActiveUser(user)) return false;
  return user.permissions.includes(permission);
}

export function hasAnyPermission(
  user: AuthenticatedUser | null,
  permissions: readonly Permission[]
): boolean {
  if (!isActiveUser(user)) return false;
  return permissions.some((p) => user.permissions.includes(p));
}

export function hasAllPermissions(
  user: AuthenticatedUser | null,
  permissions: readonly Permission[]
): boolean {
  if (!isActiveUser(user)) return false;
  return permissions.every((p) => user.permissions.includes(p));
}

export function getDefaultDashboard(user: AuthenticatedUser | null): string {
  if (!user) return "/login";
  switch (user.status) {
    case "ACTIVE":
      return ROLE_DEFAULT_ROUTES[user.role];
    case "PENDING_APPROVAL":
      return "/pending-approval";
    case "INVITED":
      return "/invitations/accept";
    case "REJECTED":
    case "SUSPENDED":
    case "DEACTIVATED":
      return "/access-restricted";
  }
}

export function canAccessRoute(
  user: AuthenticatedUser | null,
  pathname: string
): boolean {
  const rule = matchRouteRule(pathname);
  // Deny by default for unmatched routes
  if (!rule) return false;
  if (rule.devOnly && process.env.NODE_ENV === "production") return false;
  if (rule.public) return true;
  if (!isActiveUser(user)) return false;
  if (rule.allowedRoles && !rule.allowedRoles.includes(user.role)) return false;
  if (rule.requiredPermissions && !hasAllPermissions(user, rule.requiredPermissions)) {
    return false;
  }
  return true;
}

export function canAccessStore(
  user: AuthenticatedUser | null,
  storeId: string
): boolean {
  if (!isActiveUser(user)) return false;
  if (user.role === "ADMIN") return true;
  if (user.role === "SUPPLIER") return false;
  return user.assignedStoreIds.includes(storeId);
}

export function canAccessSupplier(
  user: AuthenticatedUser | null,
  supplierId: string
): boolean {
  if (!isActiveUser(user)) return false;
  if (user.role === "ADMIN" || user.role === "MANAGER") return true;
  if (user.role === "SUPPLIER") return user.supplierId === supplierId;
  return false;
}
