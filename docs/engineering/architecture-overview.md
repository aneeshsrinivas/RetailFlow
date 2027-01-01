# RetailFlow — Engineering Architecture Overview

## 1. Modular Monolith Structure
RetailFlow is a single Spring Boot 4.2.0 modular monolith (`in.retail.flow.backend`) paired with a Next.js 15 App Router frontend (`frontend/`). Each backend feature lives in its own package under `module/`:

- `module/auth` — Passwordless email OTP, Redis sessions, CSRF, Spring Security filter chain, role permissions.
- `module/admin` — Store branches, user management, invitations, supplier onboarding approvals, tax rules, system settings, audit logs.
- `module/inventory` — Store-scoped product catalog, categories, stock adjustments, reorder thresholds.
- `module/procurement` — Purchase order creation, supplier lifecycle (`ACCEPTED` → `DISPATCHED` → `DELIVERED`), and goods receipt.
- `module/billing` — POS checkout, idempotent sale recording, tax/promotion math, and invoices/receipts.
- `module/analytics` — Sales reports, profitability, CSV/PDF exports, statistical demand forecasting (`DemandModel`), and recommendations.
- `module/retail` — Shared `RetailRepository` (scoped JDBC helper enforcing store/org/supplier isolation) and `AlertsController`.

## 2. Request Lifecycle
```text
Browser (Next.js)
  → Next.js /api/:path* rewrite proxy (same-origin cookies)
  → Spring Security SessionFilter (resolves HttpOnly `session` cookie from Redis)
  → Spring Security CsrfFilter (validates `X-XSRF-TOKEN` on mutations)
  → @RestController (@Valid @RequestBody DTO)
  → @Service (@Transactional business logic & RetailRepository scope check)
  → PostgreSQL 17 / Redis 8
  → JSON / HTTP 204 Response → Frontend
```

## 3. Mentor Q&A
- **Why a modular monolith instead of microservices?** All four roles share transactional consistency over the same PostgreSQL tables (e.g., Goods Receipt and POS Checkout both lock `products` rows). A single `@Transactional` boundary guarantees consistency without distributed 2PC overhead.
- **Why `Next.js rewrites()`?** Proxying `/api/*` through Next.js keeps browser requests same-origin so `HttpOnly`, `SameSite=Lax` cookies work cleanly without third-party cookie issues.
