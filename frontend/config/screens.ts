export interface ScreenRegistryEntry {
  id: string;
  folder: string;
  name: string;
  module: "Auth" | "Cashier" | "Manager" | "Supplier" | "Admin" | "Intelligence" | "Global";
  role: string;
  route: string;
  previewRoute?: string;
  status: "Implemented" | "Shared";
}

export const SCREEN_REGISTRY: ScreenRegistryEntry[] = [
  // Auth (7)
  { id: "A01", folder: "a01_sign_in", name: "Sign In", module: "Auth", role: "Public", route: "/login", status: "Implemented" },
  { id: "A02", folder: "a02_otp_verification", name: "OTP Verification", module: "Auth", role: "Public", route: "/verify-otp", status: "Implemented" },
  { id: "A03", folder: "a03_supplier_registration", name: "Supplier Registration", module: "Auth", role: "Supplier", route: "/register/supplier", status: "Implemented" },
  { id: "A04", folder: "a04_accept_invitation", name: "Accept Invitation", module: "Auth", role: "Public", route: "/invitations/accept", status: "Implemented" },
  { id: "A05", folder: "a05_pending_approval", name: "Pending Approval", module: "Auth", role: "Supplier", route: "/pending-approval", status: "Implemented" },
  { id: "A06", folder: "a06_access_restricted", name: "Access Restricted", module: "Auth", role: "Any", route: "/access-restricted", status: "Implemented" },
  { id: "A07", folder: "a07_session_expired", name: "Session Expired", module: "Auth", role: "Any", route: "/session-expired", status: "Implemented" },
  // Cashier (8)
  { id: "C01", folder: "c01_cashier_dashboard", name: "Cashier Dashboard", module: "Cashier", role: "Cashier", route: "/cashier", status: "Implemented" },
  { id: "C02", folder: "c02_point_of_sale", name: "Point of Sale", module: "Cashier", role: "Cashier", route: "/cashier/pos", status: "Implemented" },
  { id: "C03", folder: "c03_product_lookup", name: "Product Lookup", module: "Cashier", role: "Cashier", route: "/cashier/products", status: "Implemented" },
  { id: "C04", folder: "c04_checkout", name: "Checkout", module: "Cashier", role: "Cashier", route: "/cashier/checkout", status: "Implemented" },
  { id: "C05", folder: "c05_payment_status", name: "Payment Status", module: "Cashier", role: "Cashier", route: "/cashier/payments/[paymentId]", previewRoute: "/cashier/payments/PAY-2026-0194", status: "Implemented" },
  { id: "C06", folder: "c06_invoice_and_receipt", name: "Invoice & Receipt", module: "Cashier", role: "Cashier", route: "/cashier/invoices/[invoiceId]", previewRoute: "/cashier/invoices/INV-2026-8841", status: "Implemented" },
  { id: "C07", folder: "c07_transaction_history", name: "Transaction History", module: "Cashier", role: "Cashier", route: "/cashier/transactions", status: "Implemented" },
  { id: "C08", folder: "c08_daily_sales_summary", name: "Daily Sales Summary", module: "Cashier", role: "Cashier", route: "/cashier/daily-summary", status: "Implemented" },
  // Store Manager (18)
  { id: "M01", folder: "m01_store_manager_dashboard", name: "Store Manager Dashboard", module: "Manager", role: "Manager", route: "/manager", status: "Implemented" },
  { id: "M02", folder: "m02_product_catalog", name: "Product Catalog", module: "Manager", role: "Manager", route: "/manager/products", status: "Implemented" },
  { id: "M03", folder: "m03_add_product", name: "Add Product", module: "Manager", role: "Manager", route: "/manager/products/new", status: "Implemented" },
  { id: "M04", folder: "m04_edit_product", name: "Edit Product", module: "Manager", role: "Manager", route: "/manager/products/[productId]/edit", previewRoute: "/manager/products/10482/edit", status: "Implemented" },
  { id: "M05", folder: "m05_product_detail", name: "Product Detail", module: "Manager", role: "Manager", route: "/manager/products/[productId]", previewRoute: "/manager/products/10482", status: "Implemented" },
  { id: "M06", folder: "m06_category_tax_rules", name: "Category & Tax Rules", module: "Manager", role: "Manager", route: "/manager/categories", status: "Implemented" },
  { id: "M07", folder: "m07_inventory_overview", name: "Inventory Overview", module: "Manager", role: "Manager", route: "/manager/inventory", status: "Implemented" },
  { id: "M08", folder: "m08_stock_adjustments", name: "Stock Adjustments", module: "Manager", role: "Manager", route: "/manager/inventory/adjustments", status: "Implemented" },
  { id: "M09", folder: "m09_low_stock_reorder_alerts", name: "Low Stock Reorder Alerts", module: "Manager", role: "Manager", route: "/manager/inventory/reorder", status: "Implemented" },
  { id: "M10", folder: "m10_supplier_directory", name: "Supplier Directory", module: "Manager", role: "Manager", route: "/manager/suppliers", status: "Implemented" },
  { id: "M11", folder: "m11_supplier_detail", name: "Supplier Detail", module: "Manager", role: "Manager", route: "/manager/suppliers/[supplierId]", previewRoute: "/manager/suppliers/SUP-001", status: "Implemented" },
  { id: "M12", folder: "m12_purchase_order_list", name: "Purchase Order List", module: "Manager", role: "Manager", route: "/manager/purchase-orders", status: "Implemented" },
  { id: "M13", folder: "m13_create_purchase_order", name: "Create Purchase Order", module: "Manager", role: "Manager", route: "/manager/purchase-orders/new", status: "Implemented" },
  { id: "M14", folder: "m14_purchase_order_detail", name: "Purchase Order Detail", module: "Manager", role: "Manager", route: "/manager/purchase-orders/[orderId]", previewRoute: "/manager/purchase-orders/PO-2026-0842", status: "Implemented" },
  { id: "M15", folder: "m15_goods_receipt_stock_in", name: "Goods Receipt & Stock In", module: "Manager", role: "Manager", route: "/manager/purchase-orders/[orderId]/receive", previewRoute: "/manager/purchase-orders/PO-2026-0842/receive", status: "Implemented" },
  { id: "M16", folder: "m16_discounts_promotions", name: "Discounts & Promotions", module: "Manager", role: "Manager", route: "/manager/promotions", status: "Implemented" },
  { id: "M17", folder: "m17_sales_analytics", name: "Sales Analytics", module: "Manager", role: "Manager", route: "/manager/analytics", status: "Implemented" },
  { id: "M18", folder: "m18_profitability_report", name: "Profitability Report", module: "Manager", role: "Manager", route: "/manager/profitability", status: "Implemented" },
  // Supplier (6)
  { id: "S01", folder: "s01_supplier_dashboard", name: "Supplier Dashboard", module: "Supplier", role: "Supplier", route: "/supplier", status: "Implemented" },
  { id: "S02", folder: "s02_assigned_purchase_orders", name: "Assigned Purchase Orders", module: "Supplier", role: "Supplier", route: "/supplier/orders", status: "Implemented" },
  { id: "S03", folder: "s03_purchase_order_fulfillment", name: "Purchase Order Fulfillment", module: "Supplier", role: "Supplier", route: "/supplier/orders/[orderId]", previewRoute: "/supplier/orders/PO-2026-0842", status: "Implemented" },
  { id: "S04", folder: "s04_delivery_schedule_dispatch", name: "Delivery Schedule & Dispatch", module: "Supplier", role: "Supplier", route: "/supplier/deliveries", status: "Implemented" },
  { id: "S05", folder: "s05_supplier_product_catalog", name: "Supplier Product Catalog", module: "Supplier", role: "Supplier", route: "/supplier/products", status: "Implemented" },
  { id: "S06", folder: "s06_supplier_profile_sla", name: "Supplier Profile & SLA", module: "Supplier", role: "Supplier", route: "/supplier/profile", status: "Implemented" },
  // Admin (9)
  { id: "AD01", folder: "ad01_admin_dashboard", name: "Admin Dashboard", module: "Admin", role: "Admin", route: "/admin", status: "Implemented" },
  { id: "AD02", folder: "ad02_user_management", name: "User Management", module: "Admin", role: "Admin", route: "/admin/users", status: "Implemented" },
  { id: "AD03", folder: "ad03_invite_user", name: "Invite User", module: "Admin", role: "Admin", route: "/admin/users/invite", status: "Implemented" },
  { id: "AD04", folder: "ad04_user_detail_permissions", name: "User Detail & Permissions", module: "Admin", role: "Admin", route: "/admin/users/[userId]", previewRoute: "/admin/users/1", status: "Implemented" },
  { id: "AD05", folder: "ad05_roles_access_control", name: "Roles & Access Control", module: "Admin", role: "Admin", route: "/admin/roles", status: "Implemented" },
  { id: "AD06", folder: "ad06_supplier_onboarding_approvals", name: "Supplier Onboarding Approvals", module: "Admin", role: "Admin", route: "/admin/supplier-approvals", status: "Implemented" },
  { id: "AD07", folder: "ad07_store_branch_configuration", name: "Store Branch Configuration", module: "Admin", role: "Admin", route: "/admin/stores", status: "Implemented" },
  { id: "AD08", folder: "ad08_audit_activity_logs", name: "Audit & Activity Logs", module: "Admin", role: "Admin", route: "/admin/audit-logs", status: "Implemented" },
  { id: "AD09", folder: "ad09_system_settings", name: "System Settings", module: "Admin", role: "Admin", route: "/admin/settings", status: "Implemented" },
  // Intelligence (4)
  { id: "AI01", folder: "ai01_demand_forecast_overview", name: "Demand Forecast Overview", module: "Intelligence", role: "Manager", route: "/intelligence/forecasting", status: "Implemented" },
  { id: "AI02", folder: "ai02_seasonal_demand_analysis", name: "Seasonal Demand Analysis", module: "Intelligence", role: "Manager", route: "/intelligence/seasonal-demand", status: "Implemented" },
  { id: "AI03", folder: "ai03_pricing_recommendations", name: "Pricing Recommendations", module: "Intelligence", role: "Manager", route: "/intelligence/pricing", status: "Implemented" },
  { id: "AI04", folder: "ai04_restock_intelligence", name: "Restock Intelligence", module: "Intelligence", role: "Manager", route: "/intelligence/restocking", status: "Implemented" },
  // Global (6)
  { id: "G01", folder: "g01_notifications_center", name: "Notifications Center", module: "Global", role: "Any", route: "/notifications", status: "Implemented" },
  { id: "G02", folder: "g02_user_profile_security", name: "User Profile & Security", module: "Global", role: "Any", route: "/profile", status: "Implemented" },
  { id: "G03", folder: "g03_global_search", name: "Global Search (Ctrl+K)", module: "Global", role: "Any", route: "/dev/screens", status: "Shared" },
  { id: "G04", folder: "g04_empty_state_showcase", name: "Empty State Showcase", module: "Global", role: "Dev", route: "/dev/empty-states", status: "Shared" },
  { id: "G05", folder: "g05_404_not_found", name: "404 Not Found", module: "Global", role: "Any", route: "/not-found", status: "Shared" },
  { id: "G06", folder: "g06_system_error_recovery", name: "System Error Recovery", module: "Global", role: "Any", route: "/dev/screens", status: "Shared" },
];
