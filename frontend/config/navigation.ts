import { hasAllPermissions } from "@/lib/authorization";
import type { AuthenticatedUser } from "@/types/auth.types";
import type { Permission, UserRole } from "@/types/permission.types";

export interface NavItemConfig {
  label: string;
  href: string;
  icon: string;
  allowedRoles: readonly UserRole[];
  requiredPermissions?: readonly Permission[];
}

export interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

/**
 * Role-specific navigation strictly separating the four business workspaces.
 * Zero developer links, zero cross-workspace links.
 */
export const WORKSPACE_NAV_GROUPS: NavGroupConfig[] = [
  // ADMIN
  {
    title: "Administration",
    items: [
      { label: "Dashboard", href: "/admin", icon: "dashboard", allowedRoles: ["ADMIN"] },
      { label: "User Management", href: "/admin/users", icon: "group", allowedRoles: ["ADMIN"], requiredPermissions: ["USER_VIEW"] },
      { label: "Invitations", href: "/admin/users/invite", icon: "person_add", allowedRoles: ["ADMIN"], requiredPermissions: ["USER_INVITE_MANAGER"] },
      { label: "Roles & Permissions", href: "/admin/roles", icon: "security", allowedRoles: ["ADMIN"], requiredPermissions: ["USER_CHANGE_ROLE"] },
      { label: "Supplier Approvals", href: "/admin/supplier-approvals", icon: "fact_check", allowedRoles: ["ADMIN"], requiredPermissions: ["SUPPLIER_APPROVE"] },
    ],
  },
  {
    title: "System Management",
    items: [
      { label: "Store Branches", href: "/admin/stores", icon: "store", allowedRoles: ["ADMIN"], requiredPermissions: ["STORE_MANAGE"] },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: "history", allowedRoles: ["ADMIN"], requiredPermissions: ["AUDIT_LOG_VIEW"] },
      { label: "System Settings", href: "/admin/settings", icon: "settings", allowedRoles: ["ADMIN"], requiredPermissions: ["SYSTEM_SETTINGS_MANAGE"] },
    ],
  },
  {
    title: "Sales Intelligence",
    items: [
      { label: "Demand Forecast", href: "/intelligence/forecasting", icon: "auto_awesome", allowedRoles: ["ADMIN"], requiredPermissions: ["FORECAST_VIEW"] },
      { label: "Seasonal Demand", href: "/intelligence/seasonal-demand", icon: "calendar_month", allowedRoles: ["ADMIN"], requiredPermissions: ["SEASONAL_DEMAND_VIEW"] },
      { label: "Pricing Recommendations", href: "/intelligence/pricing", icon: "price_change", allowedRoles: ["ADMIN"], requiredPermissions: ["PRICING_RECOMMENDATION_VIEW"] },
      { label: "Restock Intelligence", href: "/intelligence/restocking", icon: "trending_up", allowedRoles: ["ADMIN"], requiredPermissions: ["RESTOCK_RECOMMENDATION_VIEW"] },
    ],
  },
  // MANAGER
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/manager", icon: "dashboard", allowedRoles: ["MANAGER"] },
    ],
  },
  {
    title: "Inventory",
    items: [
      { label: "Product Catalog", href: "/manager/products", icon: "inventory_2", allowedRoles: ["MANAGER"], requiredPermissions: ["PRODUCT_VIEW"] },
      { label: "Categories", href: "/manager/categories", icon: "category", allowedRoles: ["MANAGER"], requiredPermissions: ["CATEGORY_MANAGE"] },
      { label: "Inventory Overview", href: "/manager/inventory", icon: "warehouse", allowedRoles: ["MANAGER"], requiredPermissions: ["INVENTORY_VIEW"] },
      { label: "Stock Adjustments", href: "/manager/inventory/adjustments", icon: "tune", allowedRoles: ["MANAGER"], requiredPermissions: ["INVENTORY_ADJUST"] },
      { label: "Reorder Alerts", href: "/manager/inventory/reorder", icon: "warning", allowedRoles: ["MANAGER"], requiredPermissions: ["REORDER_THRESHOLD_MANAGE"] },
    ],
  },
  {
    title: "Procurement",
    items: [
      { label: "Suppliers", href: "/manager/suppliers", icon: "local_shipping", allowedRoles: ["MANAGER"], requiredPermissions: ["SUPPLIER_VIEW"] },
      { label: "Purchase Orders", href: "/manager/purchase-orders", icon: "assignment", allowedRoles: ["MANAGER"], requiredPermissions: ["PURCHASE_ORDER_VIEW"] },
    ],
  },
  {
    title: "Sales & Pricing",
    items: [
      { label: "Discounts & Promotions", href: "/manager/promotions", icon: "sell", allowedRoles: ["MANAGER"], requiredPermissions: ["PROMOTION_MANAGE"] },
      { label: "Sales Analytics", href: "/manager/analytics", icon: "monitoring", allowedRoles: ["MANAGER"], requiredPermissions: ["SALES_REPORT_VIEW"] },
      { label: "Profitability", href: "/manager/profitability", icon: "pie_chart", allowedRoles: ["MANAGER"], requiredPermissions: ["PROFITABILITY_VIEW"] },
    ],
  },
  {
    title: "AI Intelligence",
    items: [
      { label: "Demand Forecast", href: "/intelligence/forecasting", icon: "auto_awesome", allowedRoles: ["MANAGER"], requiredPermissions: ["FORECAST_VIEW"] },
      { label: "Seasonal Demand", href: "/intelligence/seasonal-demand", icon: "calendar_month", allowedRoles: ["MANAGER"], requiredPermissions: ["FORECAST_VIEW"] },
      { label: "Pricing Recommendations", href: "/intelligence/pricing", icon: "price_change", allowedRoles: ["MANAGER"], requiredPermissions: ["FORECAST_VIEW"] },
      { label: "Restock Intelligence", href: "/intelligence/restocking", icon: "trending_up", allowedRoles: ["MANAGER"], requiredPermissions: ["FORECAST_VIEW"] },
    ],
  },
  // CASHIER
  {
    title: "Workspace",
    items: [
      { label: "Dashboard", href: "/cashier", icon: "dashboard", allowedRoles: ["CASHIER"], requiredPermissions: ["POS_ACCESS"] },
      { label: "Point of Sale", href: "/cashier/pos", icon: "point_of_sale", allowedRoles: ["CASHIER"], requiredPermissions: ["POS_ACCESS"] },
      { label: "Product Lookup", href: "/cashier/products", icon: "search", allowedRoles: ["CASHIER"], requiredPermissions: ["PRODUCT_VIEW"] },
    ],
  },
  {
    title: "Transactions",
    items: [
      { label: "Transaction History", href: "/cashier/transactions", icon: "receipt_long", allowedRoles: ["CASHIER"], requiredPermissions: ["POS_ACCESS"] },
      { label: "Daily Sales Summary", href: "/cashier/daily-summary", icon: "summarize", allowedRoles: ["CASHIER"], requiredPermissions: ["SHIFT_CLOSE"] },
    ],
  },
  // SUPPLIER
  {
    title: "Workspace",
    items: [
      { label: "Dashboard", href: "/supplier", icon: "dashboard", allowedRoles: ["SUPPLIER"] },
      { label: "Purchase Orders", href: "/supplier/orders", icon: "list_alt", allowedRoles: ["SUPPLIER"], requiredPermissions: ["PURCHASE_ORDER_VIEW"] },
      { label: "Deliveries", href: "/supplier/deliveries", icon: "schedule", allowedRoles: ["SUPPLIER"], requiredPermissions: ["SHIPMENT_UPDATE"] },
      { label: "Product Catalog", href: "/supplier/products", icon: "inventory", allowedRoles: ["SUPPLIER"] },
      { label: "Business Profile", href: "/supplier/profile", icon: "business", allowedRoles: ["SUPPLIER"] },
    ],
  },
];

export function getAuthorizedNavigation(user: AuthenticatedUser | null): NavGroupConfig[] {
  if (!user || user.status !== "ACTIVE") return [];
  return WORKSPACE_NAV_GROUPS.map((group) => ({
    title: group.title,
    items: group.items.filter((item) => {
      if (!item.allowedRoles.includes(user.role)) return false;
      if (item.requiredPermissions && !hasAllPermissions(user, item.requiredPermissions)) {
        return false;
      }
      return true;
    }),
  })).filter((group) => group.items.length > 0);
}
