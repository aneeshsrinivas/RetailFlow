# RetailFlow — Spring Boot Backend Integration Requirements

## 1. Confirmed Authentication Contract (CampusDesk-compatible)
| Method | Path | Expected Behavior |
| --- | --- | --- |
| `GET` | `/api/csrf` | Returns CSRF token for `X-XSRF-TOKEN` header |
| `POST` | `/api/auth/code` | Requests 6-digit email OTP |
| `POST` | `/api/auth/verify` | Verifies OTP; returns **HTTP 204 No Content** with `HttpOnly` session cookie |
| `GET` | `/api/auth/session` | Returns authenticated user, role, status, store/supplier scope, and effective permissions |
| `POST` | `/api/auth/logout` | Proposed — invalidates Redis-backed server session and clears cookie |

## 2. Frontend Readiness
- `frontend/services/api-client.ts` handles `HTTP 204/205`, empty bodies, `FormData`, structured JSON errors, `credentials: "include"`, and `X-XSRF-TOKEN`.
- Mock mode is strictly gated behind `process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_USE_MOCKS === "true"`.
- `/dev/*` routes are strictly gated behind `NODE_ENV === "development" && ENABLE_SCREEN_DIRECTORY === "true"`.

## 3. Core Candidate Domain Entities
`User`, `Role`, `Permission`, `Store`, `UserStoreAssignment`, `Register`, `Invitation`, `Supplier`, `SupplierApplication`, `AuditLog`, `OrganizationSettings`, `TaxRule`.
