# Proposed Spring Boot API Contracts (Future Backend)

> Status: **Proposed — Not Yet Implemented**. Frontend currently runs with `NEXT_PUBLIC_USE_MOCKS=true`.

## Target Backend Stack
- Java 25 · Spring Boot 4.2.0 · Spring Security · Spring Data JPA · PostgreSQL · Redis · Liquibase · OpenAPI

## Authentication & Session Endpoints
| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/csrf` | Fetch CSRF token for state-changing requests |
| `POST` | `/api/auth/code` | Request 6-digit email OTP |
| `POST` | `/api/auth/verify` | Verify OTP and issue Redis-backed HttpOnly session cookie |
| `GET` | `/api/auth/session` | Inspect current authenticated user & role |
| `POST` | `/api/auth/logout` | Invalidate session and clear cookie |

## Core Domain Endpoints (Planned)
- `GET/POST /api/products`, `GET/PUT /api/products/{id}`
- `GET /api/inventory`, `POST /api/inventory/adjustments`
- `GET/POST /api/purchase-orders`, `POST /api/purchase-orders/{id}/dispatch`, `POST /api/purchase-orders/{id}/receive`
- `POST /api/sales/checkout`, `GET /api/transactions`, `GET /api/invoices/{id}`
- `GET /api/intelligence/forecasting`, `GET /api/intelligence/restocking`
