# Authentication & RBAC Explained

## 1. Key Files
- `AuthController.java` — `/api/auth/code` (`202`), `/api/auth/verify` (`204`), `/api/auth/session` (`200`), `/api/auth/sign-out` (`204`).
- `CsrfController.java` — `/api/csrf` (`200`, issues `XSRF-TOKEN` cookie + JSON token).
- `AuthService.java` — Email normalization, 6-digit `SecureRandom` OTP generation, verification, and session lookup.
- `OtpEncoder.java` — HMAC-SHA256 digest binding `email + accessVersion + code` using `RETAILFLOW_OTP_SECRET`.
- `AuthStore.java` — Redis `WATCH` / `MULTI` / `EXEC` atomic single-use OTP redemption (10m TTL) and 8-hour `session` hash.
- `SessionFilter.java` — `OncePerRequestFilter` that reads the `session` cookie, verifies the account is `ACTIVE` and `access_version` matches, and populates `SecurityContextHolder`.
- `SecurityConfig.java` — Stateless filter chain enforcing `/api/admin/**`, `/api/manager/**`, `/api/cashier/**`, `/api/supplier/**`, `/api/intelligence/**`.

## 2. Why `access_version` Matters
If an admin suspends a user or changes their role, incrementing `access_version` (or changing `status != ACTIVE`) immediately invalidates both outstanding OTPs and active Redis sessions on the very next request in `SessionFilter`.

## 3. Mentor Q&A
- **Why does `/api/auth/code` return `202` even for unknown emails?** To prevent account enumeration—attackers cannot probe which emails are registered.
- **Why does `/api/auth/verify` return `204 No Content` instead of a JWT?** The session token stays in Redis and is sent only as an `HttpOnly` cookie (`session`), so JavaScript (`XSS`) can never read or exfiltrate it.
- **How is CSRF handled?** `CookieCsrfTokenRepository` sets `XSRF-TOKEN` and `api-client.ts` attaches `X-XSRF-TOKEN` on every `POST`/`PUT`/`PATCH`/`DELETE` request.
