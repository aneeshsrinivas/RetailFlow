import type { Permission, UserRole } from "@/types/permission.types";

export interface PermissionCatalogItem {
  id: Permission;
  label: string;
  category: string;
  scopeLabels?: Partial<Record<UserRole, string>>;
}

export const PERMISSION_CATEGORIES = [
  "User Administration",
  "Store & Branch Management",
  "Billing & Payments",
  "Product Management",
  "Inventory Management",
  "Purchase Orders",
  "Supplier Operations",
  "Discounts & Pricing",
  "Sales & Financial Reporting",
  "AI & Demand Intelligence",
  "System Administration",
  "Personal Account",
] as const;

export const PERMISSION_CATALOG: PermissionCatalogItem[] = [
  // 01. User Administration
  { id: "USER_VIEW", label: "View user accounts", category: "User Administration" },
  { id: "USER_INVITE_MANAGER", label: "Invite store managers", category: "User Administration" },
  { id: "USER_INVITE_CASHIER", label: "Invite cashiers", category: "User Administration" },
  { id: "USER_INVITE_SUPPLIER", label: "Invite suppliers", category: "User Administration" },
  { id: "USER_SUSPEND", label: "Suspend user accounts", category: "User Administration" },
  { id: "USER_RESTORE", label: "Restore suspended accounts", category: "User Administration" },
  { id: "USER_CHANGE_ROLE", label: "Assign and update user roles", category: "User Administration" },
  { id: "SUPPLIER_APPROVE", label: "Approve supplier applications", category: "User Administration" },
  { id: "SUPPLIER_REJECT", label: "Reject supplier applications", category: "User Administration" },

  // 02. Store & Branch Management
  { id: "STORE_MANAGE", label: "Manage store branches and terminals", category: "Store & Branch Management" },

  // 03. Billing & Payments
  { id: "POS_ACCESS", label: "Access Point of Sale terminal", category: "Billing & Payments", scopeLabels: { CASHIER: "Assigned store" } },
  { id: "SALE_CREATE", label: "Create customer bills", category: "Billing & Payments", scopeLabels: { CASHIER: "Assigned store" } },
  { id: "PAYMENT_PROCESS", label: "Process customer payments", category: "Billing & Payments" },
  { id: "INVOICE_PRINT", label: "Print customer receipts", category: "Billing & Payments" },
  { id: "TRANSACTION_VIEW_OWN", label: "View personal transaction history", category: "Billing & Payments", scopeLabels: { CASHIER: "Own transactions" } },
  { id: "TRANSACTION_VIEW_STORE", label: "View store transaction summaries", category: "Billing & Payments", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "REFUND_REQUEST", label: "Submit refund requests", category: "Billing & Payments" },
  { id: "REFUND_APPROVE", label: "Approve refund requests", category: "Billing & Payments", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "SHIFT_CLOSE", label: "Close assigned cashier shift", category: "Billing & Payments", scopeLabels: { CASHIER: "Own shift" } },

  // 04. Product Management
  { id: "PRODUCT_VIEW", label: "View retail products and prices", category: "Product Management", scopeLabels: { CASHIER: "Selling price only", MANAGER: "Assigned store" } },
  { id: "PRODUCT_CREATE", label: "Add new products", category: "Product Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "PRODUCT_UPDATE", label: "Edit product details", category: "Product Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "PRODUCT_ARCHIVE", label: "Archive products", category: "Product Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "PRODUCT_COST_VIEW", label: "View product purchase costs", category: "Product Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "CATEGORY_MANAGE", label: "Manage product categories", category: "Product Management", scopeLabels: { MANAGER: "Assigned store" } },

  // 05. Inventory Management
  { id: "INVENTORY_VIEW", label: "View inventory levels", category: "Inventory Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "INVENTORY_ADJUST", label: "Adjust stock quantities", category: "Inventory Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "STOCK_MOVEMENT_VIEW", label: "View stock movement history", category: "Inventory Management", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "REORDER_THRESHOLD_MANAGE", label: "Configure reorder thresholds", category: "Inventory Management", scopeLabels: { MANAGER: "Assigned store" } },

  // 06. Purchase Orders
  { id: "PURCHASE_ORDER_VIEW", label: "View purchase orders", category: "Purchase Orders", scopeLabels: { MANAGER: "Assigned store", SUPPLIER: "Assigned orders" } },
  { id: "PURCHASE_ORDER_CREATE", label: "Create purchase orders", category: "Purchase Orders", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "PURCHASE_ORDER_SEND", label: "Send purchase orders to suppliers", category: "Purchase Orders", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "GOODS_RECEIPT_CONFIRM", label: "Confirm goods receipt", category: "Purchase Orders", scopeLabels: { MANAGER: "Assigned store" } },

  // 07. Supplier Operations
  { id: "SUPPLIER_VIEW", label: "View supplier directory", category: "Supplier Operations" },
  { id: "SUPPLIER_MANAGE", label: "Manage supplier relationships", category: "Supplier Operations" },
  { id: "PURCHASE_ORDER_ACCEPT", label: "Accept assigned purchase orders", category: "Supplier Operations", scopeLabels: { SUPPLIER: "Assigned orders" } },
  { id: "PURCHASE_ORDER_REJECT", label: "Reject assigned purchase orders", category: "Supplier Operations", scopeLabels: { SUPPLIER: "Assigned orders" } },
  { id: "SHIPMENT_UPDATE", label: "Update delivery and dispatch status", category: "Supplier Operations", scopeLabels: { SUPPLIER: "Assigned orders" } },
  { id: "SUPPLIER_SUPPLY_HISTORY_VIEW", label: "View supply history", category: "Supplier Operations", scopeLabels: { SUPPLIER: "Own records" } },
  { id: "SUPPLIER_CATALOG_MANAGE", label: "Manage wholesale product offerings", category: "Supplier Operations", scopeLabels: { SUPPLIER: "Own catalog" } },
  { id: "SUPPLIER_PROFILE_MANAGE", label: "Manage business profile details", category: "Supplier Operations", scopeLabels: { SUPPLIER: "Own profile" } },

  // 08. Discounts & Pricing
  { id: "PROMOTION_MANAGE", label: "Manage store promotions", category: "Discounts & Pricing", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "DISCOUNT_APPLY", label: "Apply approved checkout discounts", category: "Discounts & Pricing" },
  { id: "TAX_RULE_ASSIGN", label: "Assign approved tax classifications", category: "Discounts & Pricing" },

  // 09. Sales & Financial Reporting
  { id: "ORG_REPORT_VIEW", label: "View organization summary reports", category: "Sales & Financial Reporting", scopeLabels: { ADMIN: "Org summary" } },
  { id: "SALES_REPORT_VIEW", label: "View store sales analytics", category: "Sales & Financial Reporting", scopeLabels: { MANAGER: "Assigned store" } },
  { id: "PROFITABILITY_VIEW", label: "View store profitability reports", category: "Sales & Financial Reporting", scopeLabels: { MANAGER: "Assigned store" } },

  // 10. AI & Demand Intelligence
  { id: "AI_CONFIG_MANAGE", label: "Configure AI feature availability", category: "AI & Demand Intelligence" },
  { id: "AI_PERFORMANCE_VIEW", label: "Review AI model performance", category: "AI & Demand Intelligence" },
  { id: "FORECAST_VIEW", label: "View demand forecasts", category: "AI & Demand Intelligence", scopeLabels: { ADMIN: "Organization", MANAGER: "Assigned stores" } },
  { id: "FORECAST_VIEW_ORGANIZATION", label: "View organization-wide forecasts", category: "AI & Demand Intelligence", scopeLabels: { ADMIN: "Organization" } },
  { id: "SEASONAL_DEMAND_VIEW", label: "View seasonal demand analysis", category: "AI & Demand Intelligence", scopeLabels: { ADMIN: "Organization", MANAGER: "Assigned stores" } },
  { id: "PRICING_RECOMMENDATION_VIEW", label: "View pricing recommendations", category: "AI & Demand Intelligence", scopeLabels: { ADMIN: "Organization", MANAGER: "Assigned stores" } },
  { id: "RESTOCK_RECOMMENDATION_VIEW", label: "View replenishment recommendations", category: "AI & Demand Intelligence", scopeLabels: { ADMIN: "Organization", MANAGER: "Assigned stores" } },
  { id: "PRICING_RECOMMENDATION_APPROVE", label: "Approve pricing recommendations", category: "AI & Demand Intelligence", scopeLabels: { MANAGER: "Assigned stores" } },
  { id: "RESTOCK_RECOMMENDATION_APPROVE", label: "Approve restock recommendations", category: "AI & Demand Intelligence", scopeLabels: { MANAGER: "Assigned stores" } },
  { id: "PRICING_RECOMMENDATION_APPLY", label: "Apply approved pricing changes", category: "AI & Demand Intelligence", scopeLabels: { MANAGER: "Assigned stores" } },
  { id: "RESTOCK_PURCHASE_ORDER_CREATE", label: "Create replenishment purchase orders", category: "AI & Demand Intelligence", scopeLabels: { MANAGER: "Assigned stores" } },

  // 11. System Administration
  { id: "AUDIT_LOG_VIEW", label: "Review audit and activity logs", category: "System Administration" },
  { id: "TAX_RULE_MANAGE", label: "Configure global tax policies", category: "System Administration" },
  { id: "SYSTEM_SETTINGS_MANAGE", label: "Configure system settings", category: "System Administration" },
  { id: "BACKUP_MANAGE", label: "Review backup and recovery status", category: "System Administration" },

  // 12. Personal Account
  { id: "PROFILE_MANAGE_OWN", label: "Manage personal profile", category: "Personal Account", scopeLabels: { ADMIN: "Own profile", MANAGER: "Own profile", CASHIER: "Own profile", SUPPLIER: "Own profile" } },
  { id: "NOTIFICATION_VIEW_OWN", label: "View personal notifications", category: "Personal Account", scopeLabels: { ADMIN: "Own alerts", MANAGER: "Own alerts", CASHIER: "Own alerts", SUPPLIER: "Own alerts" } },
];
