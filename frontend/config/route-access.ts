import type { Permission, UserRole } from "@/types/permission.types";

export interface RouteAccessRule {
  pattern: string;
  public?: boolean;
  devOnly?: boolean;
  allowedRoles?: readonly UserRole[];
  requiredPermissions?: readonly Permission[];
}

/**
 * Strict role-separated, deny-by-default route access rules (Phase 3).
 *
 * ADMIN:        /admin/*, /notifications, /profile
 * MANAGER:      /manager/*, /intelligence/*, /notifications, /profile
 * CASHIER:      /cashier/*, /notifications, /profile
 * SUPPLIER:     /supplier/*, /notifications, /profile
 */
export const ROUTE_ACCESS_RULES: RouteAccessRule[] = [
  // Public & special authentication routes
  { pattern: "/login", public: true },
  { pattern: "/verify-otp", public: true },
  { pattern: "/register/supplier", public: true },
  { pattern: "/invitations/accept", public: true },
  { pattern: "/pending-approval", public: true },
  { pattern: "/access-restricted", public: true },
  { pattern: "/session-expired", public: true },

  // Shared authenticated routes
  {
    pattern: "/notifications",
    allowedRoles: ["ADMIN", "MANAGER", "CASHIER", "SUPPLIER"],
    requiredPermissions: ["NOTIFICATION_VIEW_OWN"],
  },
  {
    pattern: "/profile",
    allowedRoles: ["ADMIN", "MANAGER", "CASHIER", "SUPPLIER"],
    requiredPermissions: ["PROFILE_MANAGE_OWN"],
  },

  // Administrator workspace (strictly ADMIN)
  {
    pattern: "/admin",
    allowedRoles: ["ADMIN"],
  },

  // Store Manager workspace (strictly MANAGER)
  {
    pattern: "/manager",
    allowedRoles: ["MANAGER"],
  },

  // AI Intelligence workspace (shared ADMIN + MANAGER with distinct permissions)
  {
    pattern: "/intelligence",
    allowedRoles: ["ADMIN", "MANAGER"],
    requiredPermissions: ["FORECAST_VIEW"],
  },

  // Cashier workspace (strictly CASHIER)
  {
    pattern: "/cashier",
    allowedRoles: ["CASHIER"],
    requiredPermissions: ["POS_ACCESS"],
  },

  // Supplier workspace (strictly SUPPLIER)
  {
    pattern: "/supplier",
    allowedRoles: ["SUPPLIER"],
  },

  // Internal dev-only route (never exposed in business navigation or production)
  { pattern: "/dev", devOnly: true, public: true },
];

export function matchRouteRule(pathname: string): RouteAccessRule | null {
  const normalized = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  for (const rule of ROUTE_ACCESS_RULES) {
    if (normalized === rule.pattern || normalized.startsWith(`${rule.pattern}/`)) {
      return rule;
    }
  }
  return null;
}
