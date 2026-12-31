# RetailFlow — Role & Permission Matrix

## Application Roles (Exactly 4)
- `ADMIN` — Organization-level governance, user/role administration, supplier approvals, branches, tax rules, audit logs, reporting, and AI intelligence. Does **not** inherit operational POS, payment processing, stock adjustment, or supplier fulfillment permissions.
- `MANAGER` — Assigned-store operations, cashier operations, product catalog, inventory adjustments, suppliers, purchase orders, goods receipt, promotions, analytics, profitability, and AI intelligence.
- `CASHIER` — Assigned-store POS billing, product lookup, barcode scanning, payments, receipts, personal transaction history, and shift closeout.
- `SUPPLIER` — External vendor portal scoped strictly to their own `supplierId` purchase orders, fulfillment, dispatch schedule, and profile.

## Account Statuses
`INVITED` · `PENDING_APPROVAL` · `ACTIVE` · `REJECTED` · `SUSPENDED` · `DEACTIVATED`

Account status always takes precedence over role permissions. Only `ACTIVE` accounts may enter operational workspaces.

## Development Mock Accounts (OTP: `123456`)
| Email | Role | Status | Scope |
| --- | --- | --- | --- |
| `admin@retailflow.test` | `ADMIN` | `ACTIVE` | Organization |
| `manager@retailflow.test` | `MANAGER` | `ACTIVE` | `STR-01` |
| `manager2@retailflow.test` | `MANAGER` | `ACTIVE` | `STR-02` |
| `cashier@retailflow.test` | `CASHIER` | `ACTIVE` | `STR-01` |
| `cashier2@retailflow.test` | `CASHIER` | `ACTIVE` | `STR-02` |
| `supplier@retailflow.test` | `SUPPLIER` | `ACTIVE` | `SUP-104` |
| `supplier2@retailflow.test` | `SUPPLIER` | `ACTIVE` | `SUP-105` |
| `pending@retailflow.test` | `SUPPLIER` | `PENDING_APPROVAL` | — |
| `suspended@retailflow.test` | `ADMIN` | `SUSPENDED` | — |
| `rejected@retailflow.test` | `SUPPLIER` | `REJECTED` | — |
| `deactivated@retailflow.test` | `CASHIER` | `DEACTIVATED` | `STR-01` |
