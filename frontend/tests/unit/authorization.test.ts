import { describe, expect, test } from "bun:test";
import {
  canAccessRoute,
  canAccessStore,
  canAccessSupplier,
  getDefaultDashboard,
  hasPermission,
} from "@/lib/authorization";
import { findMockUserByEmail } from "@/mocks/users.mock";

const admin = findMockUserByEmail("admin@retailflow.test")!;
const manager = findMockUserByEmail("manager@retailflow.test")!;
const cashier = findMockUserByEmail("cashier@retailflow.test")!;
const supplier = findMockUserByEmail("supplier@retailflow.test")!;
const pending = findMockUserByEmail("pending@retailflow.test")!;
const suspended = findMockUserByEmail("suspended@retailflow.test")!;

describe("RBAC default dashboards", () => {
  test("unauthenticated redirects to /login", () => {
    expect(getDefaultDashboard(null)).toBe("/login");
  });
  test("active roles route to respective dashboards", () => {
    expect(getDefaultDashboard(admin)).toBe("/admin");
    expect(getDefaultDashboard(manager)).toBe("/manager");
    expect(getDefaultDashboard(cashier)).toBe("/cashier");
    expect(getDefaultDashboard(supplier)).toBe("/supplier");
  });
  test("non-active statuses override role", () => {
    expect(getDefaultDashboard(pending)).toBe("/pending-approval");
    expect(getDefaultDashboard(suspended)).toBe("/access-restricted");
  });
});

describe("Strict Phase 3/4A workspace separation & shared AI", () => {
  test("ADMIN accesses /admin/*, /intelligence/*, /notifications, /profile", () => {
    expect(canAccessRoute(admin, "/admin/roles")).toBe(true);
    expect(canAccessRoute(admin, "/intelligence/forecasting")).toBe(true);
    expect(canAccessRoute(admin, "/intelligence/seasonal-demand")).toBe(true);
    expect(canAccessRoute(admin, "/manager")).toBe(false);
    expect(canAccessRoute(admin, "/cashier/pos")).toBe(false);
    expect(canAccessRoute(admin, "/supplier")).toBe(false);
  });
  test("MANAGER accesses only /manager/*, /intelligence/*, /notifications, /profile", () => {
    expect(canAccessRoute(manager, "/manager")).toBe(true);
    expect(canAccessRoute(manager, "/intelligence/forecasting")).toBe(true);
    expect(canAccessRoute(manager, "/admin/roles")).toBe(false);
    expect(canAccessRoute(manager, "/cashier/pos")).toBe(false);
    expect(canAccessRoute(manager, "/supplier")).toBe(false);
  });
  test("CASHIER accesses only /cashier/*, /notifications, /profile", () => {
    expect(canAccessRoute(cashier, "/cashier/pos")).toBe(true);
    expect(canAccessRoute(cashier, "/admin/roles")).toBe(false);
    expect(canAccessRoute(cashier, "/manager/products/new")).toBe(false);
    expect(canAccessRoute(cashier, "/supplier")).toBe(false);
  });
  test("SUPPLIER accesses only /supplier/*, /notifications, /profile", () => {
    expect(canAccessRoute(supplier, "/supplier/orders")).toBe(true);
    expect(canAccessRoute(supplier, "/admin/roles")).toBe(false);
    expect(canAccessRoute(supplier, "/manager")).toBe(false);
    expect(canAccessRoute(supplier, "/cashier/pos")).toBe(false);
  });
});

describe("Reconciled role permissions", () => {
  test("ADMIN has AI oversight without operational execution or POS", () => {
    expect(hasPermission(admin, "AI_CONFIG_MANAGE")).toBe(true);
    expect(hasPermission(admin, "FORECAST_VIEW_ORGANIZATION")).toBe(true);
    expect(hasPermission(admin, "ORG_REPORT_VIEW")).toBe(true);
    expect(hasPermission(admin, "POS_ACCESS")).toBe(false);
    expect(hasPermission(admin, "PRICING_RECOMMENDATION_APPROVE")).toBe(false);
    expect(hasPermission(admin, "RESTOCK_RECOMMENDATION_APPROVE")).toBe(false);
    expect(hasPermission(admin, "PRICING_RECOMMENDATION_APPLY")).toBe(false);
    expect(hasPermission(admin, "RESTOCK_PURCHASE_ORDER_CREATE")).toBe(false);
  });
  test("MANAGER cannot run POS or invite users", () => {
    expect(hasPermission(manager, "INVENTORY_ADJUST")).toBe(true);
    expect(hasPermission(manager, "RESTOCK_RECOMMENDATION_APPROVE")).toBe(true);
    expect(hasPermission(manager, "POS_ACCESS")).toBe(false);
    expect(hasPermission(manager, "SALE_CREATE")).toBe(false);
    expect(hasPermission(manager, "PAYMENT_PROCESS")).toBe(false);
    expect(hasPermission(manager, "USER_INVITE_CASHIER")).toBe(false);
  });
  test("CASHIER can create sales but cannot view product costs", () => {
    expect(hasPermission(cashier, "SALE_CREATE")).toBe(true);
    expect(hasPermission(cashier, "PRODUCT_COST_VIEW")).toBe(false);
  });
  test("SUPPLIER can manage own catalog and profile, not store inventory", () => {
    expect(hasPermission(supplier, "SUPPLIER_CATALOG_MANAGE")).toBe(true);
    expect(hasPermission(supplier, "SUPPLIER_PROFILE_MANAGE")).toBe(true);
    expect(hasPermission(supplier, "GOODS_RECEIPT_CONFIRM")).toBe(false);
    expect(hasPermission(supplier, "PRODUCT_CREATE")).toBe(false);
  });
  test("store, supplier, and suspended scoping enforced", () => {
    expect(canAccessStore(manager, "STR-01")).toBe(true);
    expect(canAccessStore(manager, "STR-02")).toBe(false);
    expect(canAccessSupplier(supplier, "SUP-104")).toBe(true);
    expect(canAccessSupplier(supplier, "SUP-105")).toBe(false);
    expect(hasPermission(suspended, "USER_VIEW")).toBe(false);
  });
});
