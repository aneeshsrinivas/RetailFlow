package in.retail.flow.backend.module.auth;

import java.util.List;
import java.util.Map;

public final class RolePermissions {
  private static final Map<UserRole, List<String>> MATRIX =
      Map.of(
          UserRole.ADMIN,
          List.of(
              "USER_VIEW",
              "USER_INVITE_MANAGER",
              "USER_INVITE_CASHIER",
              "USER_INVITE_SUPPLIER",
              "USER_SUSPEND",
              "USER_RESTORE",
              "USER_CHANGE_ROLE",
              "SUPPLIER_APPROVE",
              "SUPPLIER_REJECT",
              "STORE_MANAGE",
              "ORG_REPORT_VIEW",
              "AI_CONFIG_MANAGE",
              "AI_PERFORMANCE_VIEW",
              "FORECAST_VIEW",
              "FORECAST_VIEW_ORGANIZATION",
              "SEASONAL_DEMAND_VIEW",
              "PRICING_RECOMMENDATION_VIEW",
              "RESTOCK_RECOMMENDATION_VIEW",
              "AUDIT_LOG_VIEW",
              "TAX_RULE_MANAGE",
              "SYSTEM_SETTINGS_MANAGE",
              "BACKUP_MANAGE",
              "PROFILE_MANAGE_OWN",
              "NOTIFICATION_VIEW_OWN"),
          UserRole.MANAGER,
          List.of(
              "TRANSACTION_VIEW_STORE",
              "REFUND_APPROVE",
              "PRODUCT_VIEW",
              "PRODUCT_CREATE",
              "PRODUCT_UPDATE",
              "PRODUCT_ARCHIVE",
              "PRODUCT_COST_VIEW",
              "CATEGORY_MANAGE",
              "INVENTORY_VIEW",
              "INVENTORY_ADJUST",
              "STOCK_MOVEMENT_VIEW",
              "REORDER_THRESHOLD_MANAGE",
              "SUPPLIER_VIEW",
              "SUPPLIER_MANAGE",
              "PURCHASE_ORDER_CREATE",
              "PURCHASE_ORDER_SEND",
              "PURCHASE_ORDER_VIEW",
              "GOODS_RECEIPT_CONFIRM",
              "PROMOTION_MANAGE",
              "TAX_RULE_ASSIGN",
              "SALES_REPORT_VIEW",
              "PROFITABILITY_VIEW",
              "FORECAST_VIEW",
              "SEASONAL_DEMAND_VIEW",
              "PRICING_RECOMMENDATION_VIEW",
              "RESTOCK_RECOMMENDATION_VIEW",
              "PRICING_RECOMMENDATION_APPROVE",
              "RESTOCK_RECOMMENDATION_APPROVE",
              "PRICING_RECOMMENDATION_APPLY",
              "RESTOCK_PURCHASE_ORDER_CREATE",
              "PROFILE_MANAGE_OWN",
              "NOTIFICATION_VIEW_OWN"),
          UserRole.CASHIER,
          List.of(
              "POS_ACCESS",
              "SALE_CREATE",
              "PAYMENT_PROCESS",
              "INVOICE_PRINT",
              "TRANSACTION_VIEW_OWN",
              "REFUND_REQUEST",
              "SHIFT_CLOSE",
              "PRODUCT_VIEW",
              "DISCOUNT_APPLY",
              "PROFILE_MANAGE_OWN",
              "NOTIFICATION_VIEW_OWN"),
          UserRole.SUPPLIER,
          List.of(
              "PURCHASE_ORDER_VIEW",
              "PURCHASE_ORDER_ACCEPT",
              "PURCHASE_ORDER_REJECT",
              "SHIPMENT_UPDATE",
              "SUPPLIER_SUPPLY_HISTORY_VIEW",
              "SUPPLIER_CATALOG_MANAGE",
              "SUPPLIER_PROFILE_MANAGE",
              "PROFILE_MANAGE_OWN",
              "NOTIFICATION_VIEW_OWN"));

  private RolePermissions() {}

  public static List<String> forRole(UserRole role) {
    return MATRIX.getOrDefault(role, List.of());
  }
}
