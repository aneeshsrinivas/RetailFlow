# Procurement, Inventory & Intelligence Explained

## 1. Procurement & Goods Receipt (`ProcurementController.java`)
- **PO Creation (`POST /api/manager/{store}/orders`):** Validates the supplier is `ACTIVE` in the same organization and inserts `purchase_orders` + `purchase_items`.
- **Supplier Fulfillment (`PATCH /api/supplier/orders/{id}`):** Supplier transitions `SENT` → `ACCEPTED` → `DISPATCHED` → `DELIVERED` (or `REJECTED` with a mandatory reason). **Store stock does not change during supplier dispatch.**
- **Goods Receipt (`POST /api/manager/{store}/orders/{id}/receive`):** Atomic `@Transactional` operation. Only `accepted` units increment `products.stock`; `damaged` units are recorded separately without increasing sellable inventory.

## 2. Demand Forecasting (`DemandModel.java`)
`DemandModel` evaluates three deterministic statistical models on weekly historical sales (oldest first, excluding the incomplete current week):
- `WEIGHTED_AVERAGE`: `0.6 * last_week + 0.4 * avg(prior_3_weeks)`
- `LINEAR_TREND`: Ordinary least-squares regression over time index
- `AUTOREGRESSION`: Lag-1 linear regression (`y[t]` vs `y[t-1]`)

When ≥ 16 weeks of history exist, all 3 models are evaluated on a rolling validation window (`MAE` / `RMSE`), the lowest-`MAE` model is selected, and a 4-week holdout score is computed.

## 3. Mentor Q&A
- **Why don't AI recommendations auto-update prices or create POs?** Human-in-the-loop governance: `ADMIN` has read-only organization oversight (`FORECAST_VIEW_ORGANIZATION`), while only an assigned-store `MANAGER` can approve/apply a pricing or restock recommendation.
