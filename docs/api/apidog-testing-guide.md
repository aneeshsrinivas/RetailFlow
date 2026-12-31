# RetailFlow — Apidog & Manual Auth Testing Guide

Set Apidog environment variable: `baseUrl = http://localhost:8080`

## Testing Sequence
1. **Obtain CSRF Token:** `GET {{baseUrl}}/api/csrf` → saves `XSRF-TOKEN` cookie and returns `{ "token": "..." }`.
2. **Request OTP:** `POST {{baseUrl}}/api/auth/code` with header `X-XSRF-TOKEN: <token>` and body `{ "email": "admin@retailflow.test" }` → returns `202 Accepted`.
3. **Read OTP in Mailpit:** Open `http://localhost:8025` and copy the 6-digit code.
4. **Verify OTP:** `POST {{baseUrl}}/api/auth/verify` with `X-XSRF-TOKEN` and body `{ "email": "admin@retailflow.test", "code": "<6-digit>" }` → returns `204 No Content` and sets `HttpOnly` `session` cookie.
5. **Retrieve Session:** `GET {{baseUrl}}/api/auth/session` → returns `200 OK` with role, status, and effective permissions.
6. **Test Unauthorized Role:** Attempt `GET {{baseUrl}}/api/manager/products` as `ADMIN` → returns `403 Forbidden`.
7. **Sign Out:** `POST {{baseUrl}}/api/auth/sign-out` with `X-XSRF-TOKEN` → returns `204 No Content` and clears `session` cookie.
8. **Confirm Invalidation:** `GET {{baseUrl}}/api/auth/session` → returns `401 Unauthorized`.
