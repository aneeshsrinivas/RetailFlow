# RetailFlow

**Retail Billing and Inventory Management with Sales Analysis** — an enterprise light-mode retail operations platform unifying high-speed point-of-sale billing, multi-store inventory control, supplier purchase-order fulfillment, and demand/replenishment intelligence across four isolated role workspaces.

[Getting started](#getting-started) · [Architecture & stack](#architecture--technology-stack) · [Four-role workflows](#four-role-workspaces) · [Security & RBAC](#authentication-security--rbac) · [Testing](#testing--verification) · [Production deployment](#production-deployment-cloudflare--railway) · [Documentation](#documentation)

---

## Overview

RetailFlow connects store operations end-to-end in a single modular platform:

- **Administrators (`ADMIN`)** govern store branches, user invitations, role assignments, supplier onboarding approvals, global tax rules, audit logs, system settings, and organization-wide intelligence oversight.
- **Store Managers (`MANAGER`)** manage assigned-store product catalogs, categories, stock levels, stock adjustments, reorder alerts, supplier relationships, purchase orders, goods receipt, promotions, sales analytics, profitability reports, and operational AI approvals.
- **Cashiers (`CASHIER`)** operate a 65/35 barcode-ready POS terminal, manage customer carts, apply approved promotions and taxes, record Cash/Card/UPI payments, print thermal/PDF receipts, review personal transaction history, and close daily shifts.
- **Suppliers (`SUPPLIER`)** apply through public vendor registration, await administrator approval, manage their wholesale catalog, and fulfill assigned purchase orders (`ACCEPTED` → `DISPATCHED` → `DELIVERED`).

---

## Architecture & Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js 15 App Router, React 19, TypeScript (strict), Tailwind CSS, Zustand, TanStack Query, Bun, `@opennextjs/cloudflare` (Cloudflare Workers) |
| **Backend** | Java 25, Spring Boot 4.2.0, Spring Web MVC, Spring Security, Spring Data JPA / Hibernate, Liquibase, Spring Mail, Apache PDFBox 3.0.5, Spring Boot Actuator, Spotless (Google Java Format 1.30.0) |
| **Database & Cache** | PostgreSQL 17 (persisted relational data), Redis 8 (single-use OTP digests & 8-hour `HttpOnly` sessions) |
| **API Docs & Mail** | Springdoc OpenAPI (`/v3/api-docs`), Scalar UI (`/scalar`), Mailpit (local SMTP `1026` / web inbox `8026`) |

---

## Repository Structure

```text
RetailFlow/
├── frontend/                  # Next.js 15 App Router application & Cloudflare OpenNext config
│   ├── app/                   # Auth, workspace (admin, manager, cashier, supplier, intelligence), global routes
│   ├── components/            # AuthProvider, RouteGuard, PermissionGuard, WorkspaceShell, AuthShell, UI primitives
│   ├── config/                # Centralized roles, permissions, route-access, navigation, permission-catalog
│   ├── features/              # Live API-connected feature modules (Cashier, Orders, Intelligence, Insights, etc.)
│   ├── services/              # CSRF/HttpOnly cookie-aware api-client & auth service
│   └── tests/                 # Bun unit tests (tests/unit/) & live 4-role Playwright E2E (tests/browser/live.py)
├── backend/                   # Java 25 / Spring Boot 4.2.0 modular monolith
│   ├── src/main/java/in/retail/flow/backend/
│   │   ├── common/            # ApiProblemException, ProblemCode, ProblemResponse, GlobalExceptionHandler
│   │   └── module/            # auth, admin, inventory, procurement, billing, analytics, retail
│   ├── src/main/resources/    # application.yaml & Liquibase changelogs (001–005)
│   ├── Dockerfile             # Multi-stage Java 25 production image for Railway
│   ├── compose.yaml           # Local PostgreSQL 17, Redis 8, Mailpit
│   ├── start-local.ps1        # Windows PowerShell local startup helper
│   └── backup.ps1             # PostgreSQL pg_dump backup utility
├── docs/                      # Architecture, API contracts, RBAC specs, deployment & audit reports
└── scripts/                   # Four-role demo launcher (start-demo.ps1, demo.py, history_demo.py)
```

---

## Getting Started

Use two terminals, both starting in the repository root. Start the Spring Boot backend (and Docker infrastructure) first, then run the Next.js frontend.

### Prerequisites

- **Backend:** JDK 25 (`JAVA_HOME` configured), Docker Desktop with Docker Compose. The repository includes the Maven Wrapper (`mvnw` / `mvnw.cmd`).
- **Frontend:** Node.js 20.9+ and Bun 1.x.
- **Browser E2E (optional):** Python 3.11+ with Playwright Chromium.

### 1. Start the Backend (PostgreSQL, Redis, Mailpit & Spring Boot)

**Option A — Automated Windows PowerShell helper:**

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\backend\start-local.ps1
```

This creates `backend/.env` from `backend/.env.example` if missing, generates a cryptographically random 32-byte `RETAILFLOW_OTP_SECRET`, starts PostgreSQL (`5432`), Redis (`6379`), and Mailpit (`1026` / `8026`) via Docker Compose, and launches Spring Boot on port `8080`.

**Option B — Manual startup (PowerShell or Unix shell):**

```powershell
cd backend
Copy-Item .env.example .env
# Generate a 32-byte hex OTP secret in PowerShell:
-join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) })
```

Open `backend/.env` and paste the generated value into `RETAILFLOW_OTP_SECRET=`. Keep `RETAILFLOW_SECURE_COOKIE=false` for local HTTP and `RETAILFLOW_ADMIN_EMAIL=admin@retailflow.test`.

Then start the infrastructure and backend:

```powershell
docker compose up -d --wait
.\mvnw.cmd spring-boot:run
```

Verify the running backend:
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **Scalar API Docs:** `http://localhost:8080/scalar`
- **Health Check:** `http://localhost:8080/actuator/health`

### 2. Start the Frontend

Open a second terminal at the repository root and run inside `frontend/`:

```powershell
cd frontend
bun install --frozen-lockfile
bun run dev
```

Open `http://127.0.0.1:3000/login` (or `http://localhost:3000/login` — use one consistent hostname throughout your session so cookies stay on the same origin). Next.js proxies `/api/:path*` to `http://localhost:8080/api/:path*` via `frontend/next.config.ts`.

### 3. Check Local Email in Mailpit

Open the Mailpit web inbox at `http://localhost:8026`. All outgoing development emails—sign-in OTPs, staff invitations, and supplier onboarding notifications—are captured locally on SMTP port `1026`.

- Requesting a new OTP replaces the previous code for that email.
- If the inbox is empty, run `docker compose ps` inside `backend/` to confirm Mailpit is healthy.

### 4. Sign In as Platform Administrator

1. Open `http://127.0.0.1:3000/login`.
2. Enter the email configured in `RETAILFLOW_ADMIN_EMAIL` (default `admin@retailflow.test`) and click **Send Verification Code**.
3. Open Mailpit (`http://localhost:8026`), copy the 6-digit code from the latest email, and submit it on `/verify-otp` to enter `/admin`.

### 5. Try the Full Four-Role Retail Workflow

1. **Administrator (`/admin`):** Create a store branch (`/admin/stores`), set organization currency (e.g., `INR`) and tax rules (`/admin/settings`), and invite a Store Manager and Cashier (`/admin/users/invite`).
2. **Manager & Cashier Onboarding (`/invitations/accept`):** Open the invitation links in Mailpit (`8026`), accept each invitation, and sign in via OTP.
3. **Supplier Onboarding (`/register/supplier`):** Register a vendor account, verify email via Mailpit to reach `/pending-approval`, then approve the supplier from the Administrator's `/admin/supplier-approvals` queue.
4. **Procurement & Goods Receipt:** As Manager, create a product (`/manager/products/new`) and a purchase order (`/manager/purchase-orders/new`). As Supplier (`/supplier/orders`), mark it `ACCEPTED` → `DISPATCHED` → `DELIVERED` (store stock remains unchanged until Manager confirms). As Manager, receive the goods (`/manager/purchase-orders/[orderId]/receive`) to increment inventory.
5. **POS Billing & Analytics:** As Cashier (`/cashier/pos`), scan or search the product, add items to cart, apply promotions, complete checkout (`/cashier/checkout`), and view/print the invoice (`/cashier/invoices/[invoiceId]`). Check updated stock, gross profit, and demand forecasts across `/manager/analytics`, `/manager/profitability`, and `/intelligence/*`.

### 6. Stop & Backup Local Services

Press `Ctrl+C` in the frontend and backend terminals, then run from `backend/`:

```powershell
# Optional: create a PostgreSQL binary backup before stopping
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\backup.ps1

# Stop containers without deleting data volumes
docker compose stop
```

See [backend/RECOVERY.md](backend/RECOVERY.md) for restore procedures.

---

## Authentication, Security & RBAC

- **Passwordless Email OTP:** `POST /api/auth/code` returns `202 Accepted` with a neutral acknowledgment to prevent account enumeration. Codes are 6-digit random values hashed with **HMAC-SHA256** (`OtpEncoder`) bound to normalized email and `access_version`, valid for **10 minutes** in Redis (`AuthStore`).
- **Atomic Single-Use Redemption:** `POST /api/auth/verify` uses a Redis `WATCH` / `MULTI` / `EXEC` transaction to redeem the OTP once, rotate the session token, invalidate any previous token, and return `204 No Content` with an `HttpOnly`, `SameSite=Lax` cookie named `session` (8-hour lifetime).
- **Session & CSRF:** `GET /api/auth/session` returns the authenticated user, role, status, store/supplier scope, and effective permissions. All state-changing requests require `X-XSRF-TOKEN` obtained from `GET /api/csrf`. `POST /api/auth/sign-out` deletes the Redis session and clears the cookie (`204 No Content`).
- **Account Lifecycle:** `INVITED`, `PENDING_APPROVAL`, `ACTIVE`, `REJECTED`, `SUSPENDED`, `DEACTIVATED`. Account status overrides role permissions; suspending an active account immediately invalidates existing sessions on the next `SessionFilter` check.
- **Strict Role Separation:**
  - `ADMIN`: `/admin/*`, `/intelligence/*` (organization-level oversight & AI config only), `/notifications`, `/profile`.
  - `MANAGER`: `/manager/*`, `/intelligence/*` (assigned-store operational approvals & PO generation), `/notifications`, `/profile`.
  - `CASHIER`: `/cashier/*` (selling prices only; purchase costs redacted), `/notifications`, `/profile`.
  - `SUPPLIER`: `/supplier/*` (scoped strictly to own `supplierId`), `/notifications`, `/profile`.

---

## Database & Migrations

Hibernate runs with `spring.jpa.hibernate.ddl-auto: validate` and **Liquibase** owns the PostgreSQL schema via versioned changelogs in `backend/src/main/resources/db/changelog/`:

1. `001-initial-auth-schema.sql` — `organizations`, `stores`, `accounts`, `store_assignments`
2. `002-retail.sql` — `tax_rules`, `suppliers`, `products`, `promotions`, `purchase_orders`, `purchase_order_items`, `sales`, `sale_items`, `stock_movements`, `audit_logs`, `notifications`
3. `003-sale-currency.sql` — Historical sale currency persistence
4. `004-intelligence.sql` — Demand forecasting & recommendation tracking
5. `005-contacts.sql` — Supplier contact & SLA extensions

---

## Testing & Verification

### Frontend

```powershell
cd frontend
bun install --frozen-lockfile
bun run typecheck
bun run typecheck:tests
bun test
bun run build
```

### Backend (Requires Running PostgreSQL for `RetailFlowTest`)

```powershell
cd backend
$env:RF_TEST_URL = "jdbc:postgresql://localhost:5432/retailflow_test?user=retailflow&password=retailflow_local"
.\mvnw.cmd spotless:check
.\mvnw.cmd --batch-mode --no-transfer-progress "-DfailIfNoTests=true" clean verify
```

### Live Four-Role Browser E2E (`frontend/tests/browser/live.py`)

Run only against a **fresh disposable database**, flushed Redis, and empty Mailpit inbox:

```powershell
$env:RF_LIVE_TEST = "1"
$env:RF_ORIGIN = "http://127.0.0.1:3000"
$env:RETAILFLOW_ADMIN_EMAIL = "admin@retailflow.test"
python frontend/tests/browser/live.py
```

---

## Production Deployment (Cloudflare + Railway)

- **Frontend:** Cloudflare Workers via `@opennextjs/cloudflare` (`frontend/wrangler.jsonc`, `frontend/open-next.config.ts`). Build and deploy with `bun run cf:build` and `bun run cf:deploy`.
- **Backend:** Railway via multi-stage [backend/Dockerfile](backend/Dockerfile) (`eclipse-temurin:25-jdk` → `eclipse-temurin:25-jre`, binds `0.0.0.0:$PORT`, `/actuator/health`).

See [docs/deployment/cloudflare-and-railway.md](docs/deployment/cloudflare-and-railway.md) for the complete environment-variable checklist and step-by-step deployment guide.

---

## Current Scope Notes

- **Payments:** Cash, Card, and UPI checkout flows record the selected payment method and reference on the transaction; no external payment gateway is integrated.
- **Demand Intelligence:** Forecasting (`DemandModel`) uses deterministic statistical models (`WEIGHTED_AVERAGE`, `LINEAR_TREND`, `AUTOREGRESSION`) evaluated on historical sales data rather than trained external ML models.

---

## Documentation

- [Cloudflare & Railway Deployment Guide](docs/deployment/cloudflare-and-railway.md)
- [Role & Permission Matrix](docs/specifications/role-permissions.md)
- [Authoritative Business Epics](docs/specifications/business-epics.md)
- [Intelligence API Specification](docs/api/intelligence.md)
- [Apidog Testing Guide](docs/api/apidog-testing-guide.md)
- [Design System Tokens](docs/architecture/design-system.md)
- [Local E2E Verification Audit](docs/audits/local-e2e-verification.md)
