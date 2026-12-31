package in.retail.flow.backend.module.auth;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class AuthorizationTest {
  @Test
  void adminHasAiOversightWithoutOperationalExecution() {
    var perms = RolePermissions.forRole(UserRole.ADMIN);
    assertThat(perms)
        .contains(
            "FORECAST_VIEW",
            "FORECAST_VIEW_ORGANIZATION",
            "SEASONAL_DEMAND_VIEW",
            "PRICING_RECOMMENDATION_VIEW",
            "RESTOCK_RECOMMENDATION_VIEW",
            "AI_CONFIG_MANAGE",
            "AI_PERFORMANCE_VIEW")
        .doesNotContain(
            "POS_ACCESS",
            "PRICING_RECOMMENDATION_APPROVE",
            "RESTOCK_RECOMMENDATION_APPROVE",
            "PRICING_RECOMMENDATION_APPLY",
            "RESTOCK_PURCHASE_ORDER_CREATE");
  }

  @Test
  void managerHasStoreAiExecutionWithoutOrgAiConfig() {
    var perms = RolePermissions.forRole(UserRole.MANAGER);
    assertThat(perms)
        .contains(
            "FORECAST_VIEW",
            "SEASONAL_DEMAND_VIEW",
            "PRICING_RECOMMENDATION_VIEW",
            "RESTOCK_RECOMMENDATION_VIEW",
            "PRICING_RECOMMENDATION_APPROVE",
            "RESTOCK_RECOMMENDATION_APPROVE",
            "PRICING_RECOMMENDATION_APPLY",
            "RESTOCK_PURCHASE_ORDER_CREATE")
        .doesNotContain("AI_CONFIG_MANAGE", "FORECAST_VIEW_ORGANIZATION", "POS_ACCESS");
  }

  @Test
  void cashierAndSupplierHaveNoAiPermissions() {
    assertThat(RolePermissions.forRole(UserRole.CASHIER))
        .doesNotContain("FORECAST_VIEW", "AI_CONFIG_MANAGE", "PRICING_RECOMMENDATION_VIEW");
    assertThat(RolePermissions.forRole(UserRole.SUPPLIER))
        .doesNotContain("FORECAST_VIEW", "AI_CONFIG_MANAGE", "RESTOCK_RECOMMENDATION_VIEW");
  }
}
