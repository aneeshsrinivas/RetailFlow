# Billing & POS Module Explained

## 1. Key Files
- `BillingController.java` — Thin HTTP layer exposing `POST /api/cashier/{store}/sales`, `GET /api/cashier/invoices/{id}`, `GET /api/cashier/{store}/sales`.
- `BillingService.java` — Transactional checkout, pricing/discount/tax math, idempotency, and receipt generation.

## 2. Step-by-Step Checkout Flow (`BillingService.checkout`)
1. **Scope Check:** `db.scoped(p, store, UserRole.CASHIER)` verifies the caller is an `ACTIVE` `CASHIER` assigned to `store`.
2. **Payment Validation:** `CASH` requires no reference; `CARD` and `UPI` require a non-blank `reference`.
3. **Idempotency Lock:** `pg_advisory_xact_lock(hashtextextended(?::text, 0))` serializes retries of the same `saleId`. If `saleId` already exists with identical items/payment, it returns the existing receipt without deducting stock twice.
4. **Row Locking (`FOR UPDATE`):** Locks `products` rows in deterministic sorted `productId` order to prevent deadlocks and race conditions, verifying `stock >= quantity`.
5. **Server-Side Financial Math (`BigDecimal`, `RoundingMode.HALF_UP`):**
   - `gross = price * quantity`
   - `discount = gross * promoPercent / 100`
   - `tax = (gross - discount) * taxRate / 100`
   - `total = subtotal - discount + tax`
6. **Persist & Deduct:** Inserts `sales` (capturing organization `currency` at sale time), inserts `sale_items`, calls `db.move(..., -quantity)` to decrement `products.stock`, and writes an `audit_logs` entry.

## 3. Mentor Q&A
- **Why calculate totals on the server instead of trusting the frontend?** Client prices/discounts can be tampered with; the server reads authoritative `price`, `tax_rules.rate`, and active `promotions` directly from PostgreSQL.
- **Why store `currency` on `sales`?** If an admin later changes the organization's currency, historical invoices retain the currency they were actually billed in.
