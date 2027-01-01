# RetailFlow — 19 Authoritative Business Epics

## Cashier / Sales Staff (5 Epics)
1. **Billing Management** (`/cashier/pos`, `/cashier/checkout`, `/cashier/invoices/[invoiceId]`)
2. **Product Lookup** (`/cashier/products`)
3. **Payment Processing** (`/cashier/checkout`, `/cashier/payments/[paymentId]`)
4. **Daily Sales Tracking** (`/cashier/transactions`, `/cashier/daily-summary`)
5. **Notifications and Alerts** (`/notifications`)

## Store Manager (6 Epics)
1. **Inventory Management** (`/manager/products`, `/manager/categories`, `/manager/inventory`)
2. **Stock Monitoring** (`/manager/inventory`, `/manager/inventory/reorder`)
3. **Purchase and Supplier Management** (`/manager/suppliers`, `/manager/purchase-orders`)
4. **Pricing and Discount Management** (`/manager/promotions`)
5. **Sales Analysis** (`/manager/analytics`, `/manager/profitability`)
6. **Inventory Alerts and Reordering** (`/manager/inventory/reorder`, `/intelligence/restocking`)

## Supplier / Vendor (2 Epics)
1. **Order Management** (`/supplier/orders`, `/supplier/orders/[orderId]`)
2. **Delivery Tracking** (`/supplier/deliveries`, `/supplier/products`, `/supplier/profile`)

## System Administrator (6 Epics)
1. **User Management** (`/admin/users`, `/admin/users/invite`, `/admin/supplier-approvals`)
2. **System Monitoring** (`/admin/audit-logs`)
3. **Data Management and Security** (`/admin/settings`, `backend/backup.ps1`)
4. **Reporting and Analytics** (`/admin`, `/admin/stores`)
5. **Tax and Configuration Management** (`/admin/settings`)
6. **AI-Based Sales Prediction and Recommendation** (`/intelligence/*` — organization oversight & AI config)
