# RetailFlow — Google Stitch Source Audit

- **Export Root:** `stitch_retailflow_retail_management_platform/` (preserved read-only)
- **Total Screen Folders:** 58
- **Total `code.html` Files:** 58
- **Total `screen.png` Files:** 58
- **Separately Stored Product Images:** 8 (3 unique by SHA-256)
- **Embedded Base64 Images:** 16 (8 unique by SHA-256, extracted to `frontend/public/`)
- **Design System Spec:** `retailflow_design_system.md` (RetailFlow Enterprise Light)
- **Product Intelligence Spec:** `product_intelligence.md`

## Findings

- Every screen in the original export is a standalone HTML document with repeated Tailwind CDN scripts and inline config blocks.
- Typography is consistent: **Inter** (UI & display), **JetBrains Mono** (SKUs, invoice IDs, barcodes, PO numbers), and **Material Symbols Outlined** (icons).
- Light theme only (`#F7F8FC` canvas, `#FFFFFF` surfaces, `#5046E5` primary indigo, `#7C3AED` secondary violet).
- All 58 screen IDs map cleanly to the required Next.js App Router architecture below.

## Screen Inventory

| ID | Original Folder | Component | Next.js Route | Module | Status |
| --- | --- | --- | --- | --- | --- |
| A01 | `a01_sign_in` | `SignInPage` | `/login` | Auth | Planned |
| A02 | `a02_otp_verification` | `OtpVerificationPage` | `/verify-otp` | Auth | Planned |
| A03 | `a03_supplier_registration` | `SupplierRegistrationPage` | `/register/supplier` | Auth | Planned |
| A04 | `a04_accept_invitation` | `AcceptInvitationPage` | `/invitations/accept` | Auth | Planned |
| A05 | `a05_pending_approval` | `PendingApprovalPage` | `/pending-approval` | Auth | Planned |
| A06 | `a06_access_restricted` | `AccessRestrictedPage` | `/access-restricted` | Auth | Planned |
| A07 | `a07_session_expired` | `SessionExpiredPage` | `/session-expired` | Auth | Planned |
| C01 | `c01_cashier_dashboard` | `CashierDashboardPage` | `/cashier` | Cashier | Planned |
| C02 | `c02_point_of_sale` | `PointOfSalePage` | `/cashier/pos` | Cashier | Planned |
| C03 | `c03_product_lookup` | `ProductLookupPage` | `/cashier/products` | Cashier | Planned |
| C04 | `c04_checkout` | `CheckoutPage` | `/cashier/checkout` | Cashier | Planned |
| C05 | `c05_payment_status` | `PaymentStatusPage` | `/cashier/payments/[paymentId]` | Cashier | Planned |
| C06 | `c06_invoice_and_receipt` | `InvoiceReceiptPage` | `/cashier/invoices/[invoiceId]` | Cashier | Planned |
| C07 | `c07_transaction_history` | `TransactionHistoryPage` | `/cashier/transactions` | Cashier | Planned |
| C08 | `c08_daily_sales_summary` | `DailySalesSummaryPage` | `/cashier/daily-summary` | Cashier | Planned |
| M01 | `m01_store_manager_dashboard` | `ManagerDashboardPage` | `/manager` | Manager | Planned |
| M02 | `m02_product_catalog` | `ProductCatalogPage` | `/manager/products` | Manager | Planned |
| M03 | `m03_add_product` | `AddProductPage` | `/manager/products/new` | Manager | Planned |
| M04 | `m04_edit_product` | `EditProductPage` | `/manager/products/[productId]/edit` | Manager | Planned |
| M05 | `m05_product_detail` | `ProductDetailsPage` | `/manager/products/[productId]` | Manager | Planned |
| M06 | `m06_category_tax_rules` | `CategoryTaxRulesPage` | `/manager/categories` | Manager | Planned |
| M07 | `m07_inventory_overview` | `InventoryOverviewPage` | `/manager/inventory` | Manager | Planned |
| M08 | `m08_stock_adjustments` | `StockAdjustmentPage` | `/manager/inventory/adjustments` | Manager | Planned |
| M09 | `m09_low_stock_reorder_alerts` | `ReorderAlertsPage` | `/manager/inventory/reorder` | Manager | Planned |
| M10 | `m10_supplier_directory` | `SupplierDirectoryPage` | `/manager/suppliers` | Manager | Planned |
| M11 | `m11_supplier_detail` | `SupplierDetailsPage` | `/manager/suppliers/[supplierId]` | Manager | Planned |
| M12 | `m12_purchase_order_list` | `PurchaseOrdersPage` | `/manager/purchase-orders` | Manager | Planned |
| M13 | `m13_create_purchase_order` | `CreatePurchaseOrderPage` | `/manager/purchase-orders/new` | Manager | Planned |
| M14 | `m14_purchase_order_detail` | `PurchaseOrderDetailsPage` | `/manager/purchase-orders/[orderId]` | Manager | Planned |
| M15 | `m15_goods_receipt_stock_in` | `GoodsReceiptPage` | `/manager/purchase-orders/[orderId]/receive` | Manager | Planned |
| M16 | `m16_discounts_promotions` | `DiscountsPromotionsPage` | `/manager/promotions` | Manager | Planned |
| M17 | `m17_sales_analytics` | `SalesAnalyticsPage` | `/manager/analytics` | Manager | Planned |
| M18 | `m18_profitability_report` | `ProfitabilityReportPage` | `/manager/profitability` | Manager | Planned |
| S01 | `s01_supplier_dashboard` | `SupplierDashboardPage` | `/supplier` | Supplier | Planned |
| S02 | `s02_assigned_purchase_orders` | `AssignedOrdersPage` | `/supplier/orders` | Supplier | Planned |
| S03 | `s03_purchase_order_fulfillment` | `OrderFulfillmentPage` | `/supplier/orders/[orderId]` | Supplier | Planned |
| S04 | `s04_delivery_schedule_dispatch` | `DeliverySchedulePage` | `/supplier/deliveries` | Supplier | Planned |
| S05 | `s05_supplier_product_catalog` | `SupplierProductCatalogPage` | `/supplier/products` | Supplier | Planned |
| S06 | `s06_supplier_profile_sla` | `SupplierProfilePage` | `/supplier/profile` | Supplier | Planned |
| AD01 | `ad01_admin_dashboard` | `AdminDashboardPage` | `/admin` | Admin | Planned |
| AD02 | `ad02_user_management` | `UserManagementPage` | `/admin/users` | Admin | Planned |
| AD03 | `ad03_invite_user` | `InviteUserPage` | `/admin/users/invite` | Admin | Planned |
| AD04 | `ad04_user_detail_permissions` | `UserDetailsPage` | `/admin/users/[userId]` | Admin | Planned |
| AD05 | `ad05_roles_access_control` | `RolesPermissionsPage` | `/admin/roles` | Admin | Planned |
| AD06 | `ad06_supplier_onboarding_approvals` | `SupplierApprovalsPage` | `/admin/supplier-approvals` | Admin | Planned |
| AD07 | `ad07_store_branch_configuration` | `StoreConfigurationPage` | `/admin/stores` | Admin | Planned |
| AD08 | `ad08_audit_activity_logs` | `AuditLogsPage` | `/admin/audit-logs` | Admin | Planned |
| AD09 | `ad09_system_settings` | `SystemSettingsPage` | `/admin/settings` | Admin | Planned |
| AI01 | `ai01_demand_forecast_overview` | `DemandForecastPage` | `/intelligence/forecasting` | Intelligence | Planned |
| AI02 | `ai02_seasonal_demand_analysis` | `SeasonalDemandPage` | `/intelligence/seasonal-demand` | Intelligence | Planned |
| AI03 | `ai03_pricing_recommendations` | `PricingRecommendationsPage` | `/intelligence/pricing` | Intelligence | Planned |
| AI04 | `ai04_restock_intelligence` | `RestockIntelligencePage` | `/intelligence/restocking` | Intelligence | Planned |
| G01 | `g01_notifications_center` | `NotificationCenterPage` | `/notifications` | Global | Planned |
| G02 | `g02_user_profile_security` | `UserProfilePage` | `/profile` | Global | Planned |
| G03 | `g03_global_search` | `GlobalSearchDialog` | `Ctrl+K` / `/dev/screens` | Global | Planned |
| G04 | `g04_empty_state_showcase` | `EmptyStateShowcase` | `/dev/empty-states` | Global | Planned |
| G05 | `g05_404_not_found` | `NotFoundPage` | `app/not-found.tsx` | Global | Planned |
| G06 | `g06_system_error_recovery` | `SystemErrorPage` | `app/error.tsx` | Global | Planned |
