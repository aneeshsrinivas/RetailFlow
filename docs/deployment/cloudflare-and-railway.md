# RetailFlow — Production Deployment Guide (Railway + Cloudflare)

## Architecture Overview
- **Frontend (Cloudflare Workers via OpenNext):** `frontend/` deployed with `@opennextjs/cloudflare` (`wrangler.jsonc`, `open-next.config.ts`). Next.js `rewrites()` proxies `/api/:path*` to the Railway Spring Boot URL so browser cookies (`session`, `XSRF-TOKEN`) remain same-origin (`SameSite=Lax`, `HttpOnly`, `Secure`).
- **Backend (Railway via Dockerfile):** `backend/Dockerfile` builds the Java 25 / Spring Boot 4.2.0 JAR, binds to `0.0.0.0:$PORT`, runs Liquibase migrations on startup, and exposes `/actuator/health`.

---

## 1. Backend Deployment on Railway
1. Create a Railway project with **PostgreSQL 17**, **Redis 8**, and a **Service** pointing to `backend/` (Railway auto-detects `backend/Dockerfile`).
2. Set the following Railway **Variables** on the backend service:
   | Variable | Value / Source |
   | --- | --- |
   | `POSTGRES_URL` | `jdbc:postgresql://<pg-host>:<pg-port>/<pg-db>` |
   | `POSTGRES_USERNAME` | Railway Postgres username |
   | `POSTGRES_PASSWORD` | Railway Postgres password |
   | `RETAILFLOW_REDIS_URL` | Railway Redis connection URL (`redis://...`) |
   | `RETAILFLOW_OTP_SECRET` | 64-char hex random secret (`openssl rand -hex 32`) |
   | `RETAILFLOW_ADMIN_EMAIL` | Initial platform administrator email |
   | `RETAILFLOW_FRONTEND_URL` | Deployed Cloudflare frontend origin (`https://<your-worker>.workers.dev`) |
   | `RETAILFLOW_SECURE_COOKIE` | `true` |
   | `RETAILFLOW_SMTP_HOST` | Production SMTP host (e.g. Resend / Postmark / SES) |
   | `RETAILFLOW_SMTP_PORT` | `587` |
   | `RETAILFLOW_SMTP_STARTTLS` | `true` |
   | `RETAILFLOW_SMTP_AUTH` | `true` |
   | `RETAILFLOW_SMTP_USERNAME` | Production SMTP username |
   | `RETAILFLOW_SMTP_PASSWORD` | Production SMTP password / API key |
   | `RETAILFLOW_MAIL_FROM` | Verified sender email |
3. Configure Railway health check path to `/actuator/health` (`HTTP 200`).
4. Note the public HTTPS URL assigned by Railway (e.g. `https://<your-backend>.up.railway.app`).

---

## 2. Frontend Deployment on Cloudflare Workers
1. In `frontend/`, set `SPRING_BOOT_API_URL` to your deployed Railway backend HTTPS URL:
   - `NEXT_PUBLIC_API_BASE_URL=/api`
   - `NEXT_PUBLIC_USE_MOCKS=false`
   - `ENABLE_SCREEN_DIRECTORY=false`
   - `SPRING_BOOT_API_URL=https://<your-backend>.up.railway.app`
2. Build and deploy:
   ```powershell
   cd frontend
   bun install --frozen-lockfile
   bun run cf:build
   bun run cf:deploy
   ```
3. Update `RETAILFLOW_FRONTEND_URL` in Railway to match the deployed Cloudflare URL so CORS allows it.
