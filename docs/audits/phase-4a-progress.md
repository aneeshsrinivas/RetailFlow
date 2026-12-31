# RetailFlow — Phase 4A Progress Checklist

- **Reference Repository:** `https://github.com/instello/CampusDesk` (Commit `389c99892da35d64c3fc03c89895af931b47de5eb1d820914becd9674b6c70c4`)
- **Completed Batches:**
  - **Batch 1:** Reference & environment inspection (Java 25.0.5.1, `docker-compose v5.8.1`, ports free).
  - **Batch 2:** Maven Wrapper, `pom.xml` (Spring Boot 4.2.0, Java 25), `.env.example`, `compose.yaml` (PostgreSQL 17, Redis 8, Mailpit).
  - **Batch 3:** Liquibase schema (`001-initial-auth-schema.sql`), `Account`, `AccountRepository`, `AdministratorBootstrap`.
  - **Batch 4:** `AuthController`, `CsrfController`, `AuthService`, `AuthStore`, `AuthMailer`, `OtpEncoder`, `SessionCookies`, `SessionFilter`, `SecurityConfig`.
  - **Batch 5:** Reconciled strict 4-role isolation + shared AI Intelligence permissions (`ADMIN` oversight vs `MANAGER` operational execution) in both `RolePermissions.java` and frontend `permissions.ts` / `permission-catalog.ts` / `route-access.ts` / `navigation.ts`.
  - **Batch 6:** Frontend `api-client.ts` (`HTTP 204`, `X-XSRF-TOKEN`), `auth.service.ts`, `AuthProvider.tsx`, `next.config.ts` proxy rewrite.
  - **Batch 7:** `OtpEncoderTest`, `AuthServiceTest`, `AuthorizationTest`, `authorization.test.ts`, `api-client.test.ts`, Apidog & Phase 4A documentation.
- **Next Phase:** Start local Docker infrastructure (`docker-compose up -d --wait`) and implement Phase 4B business endpoints (Staff Invitations, Supplier Onboarding, Admin CRUD).
