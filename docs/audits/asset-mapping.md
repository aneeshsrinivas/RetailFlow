# RetailFlow — Asset Mapping & Deduplication

All original files inside `stitch_retailflow_retail_management_platform/` are preserved untouched as read-only references.

## 1. Extracted & Deduplicated Product Images

8 local product image files across 3 screen folders were hashed (SHA-256) and consolidated into **3 unique files** inside `frontend/public/images/products/`, plus **1 unique product image** extracted from embedded Base64 data:

| Destination Path | SHA-256 (12) | Original Sources | Confirmed Product Name | Size (bytes) |
| --- | --- | --- | --- | --- |
| `frontend/public/images/products/espresso-beans.png` | `47ccef99d3df` | `c02_point_of_sale/images/image_1.png`, `c03_product_lookup/images/image_1.png`, `m02_product_catalog/images/image_1.png` | Artisanal Espresso Beans | 853,898 |
| `frontend/public/images/products/olive-oil.png` | `33c71d4fd044` | `c02_point_of_sale/images/image_2.png`, `m02_product_catalog/images/image_3.png` | Extra Virgin Olive Oil 500ml | 853,440 |
| `frontend/public/images/products/sourdough-loaf.png` | `483c7cff3a92` | `c02_point_of_sale/images/image_3.png`, `c03_product_lookup/images/image_2.png`, `m02_product_catalog/images/image_2.png` | Artisan Sourdough Loaf | 1,058,582 |
| `frontend/public/images/products/organic-whole-milk.png` | `d2e3dd407aa8` | Base64 in `c02_point_of_sale`, `c03_product_lookup`, `m02_product_catalog`, `m04_edit_product`, `m05_product_detail` | Organic Whole Milk / Catalog Preview | 803,691 |

## 2. Extracted & Deduplicated Illustrations (from Base64)

16 screens contained embedded Base64 PNG images. Deduplicating by SHA-256 yielded **8 unique illustrations** stored in `frontend/public/illustrations/`:

| Destination Path | SHA-256 (12) | Original Screen(s) | Size (bytes) |
| --- | --- | --- | --- |
| `frontend/public/illustrations/auth/retail-store-hero.png` | `a5117b3b7420` | `a01_sign_in` | 1,108,198 |
| `frontend/public/illustrations/auth/otp-verification.png` | `45f3c0bcf9bd` | `a02_otp_verification` | 823,306 |
| `frontend/public/illustrations/auth/supplier-registration.png` | `ef0d84a28a58` | `a03_supplier_registration`, `s01_supplier_dashboard` (deduped) | 1,057,793 |
| `frontend/public/illustrations/auth/approval-pending.png` | `ef7cd1fa6181` | `a05_pending_approval` | 940,108 |
| `frontend/public/illustrations/auth/access-restricted.png` | `e85ba0e798f3` | `a06_access_restricted` | 883,880 |
| `frontend/public/illustrations/payments/payment-success.png` | `392e00c95e72` | `c05_payment_status` | 861,131 |
| `frontend/public/illustrations/empty-states/empty-state.png` | `a7e860dc46fc` | `g04_empty_state_showcase`, `m09_low_stock_reorder_alerts` (deduped) | 1,081,403 |
| `frontend/public/illustrations/empty-states/not-found.png` | `1ab54c247e77` | `g05_404_not_found`, `g06_system_error_recovery` (deduped) | 815,999 |
