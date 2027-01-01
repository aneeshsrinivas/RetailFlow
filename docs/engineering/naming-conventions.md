# RetailFlow — File & Package Naming Conventions (CampusDesk Parity)

RetailFlow follows the exact naming and structural conventions established in [`instello/CampusDesk`](https://github.com/instello/CampusDesk):

| Layer | CampusDesk Convention | RetailFlow Implementation |
| --- | --- | --- |
| **Root Package** | `in.campus.desk.backend` | `in.retail.flow.backend` (`BackendApplication.java`) |
| **Common Packages** | `common/exceptions/`, `common/responses/` | `common/exceptions/`, `common/responses/` (`ApiProblemException`, `ProblemCode`, `ProblemResponse`, `GlobalExceptionHandler`) |
| **Feature Modules** | `module/<feature>/` | `module/auth/`, `module/admin/`, `module/inventory/`, `module/procurement/`, `module/billing/`, `module/analytics/`, `module/retail/` |
| **Auth Module Classes** | `Account`, `AccountRepository`, `AuthController`, `AuthService`, `AuthStore`, `AuthMailer`, `OtpEncoder`, `CsrfController`, `SecurityConfig`, `SessionCookies`, `SessionFilter` | Identical class names and responsibilities under `module/auth/` |
| **DTO Records** | `module/<feature>/dto/*Request.java`, `*Response.java` | `CodeRequest`, `CodeResponse`, `VerifyRequest`, `SessionResponse`, `CsrfResponse` |
| **Controllers & Services** | `*Controller.java`, `*Service.java`, `*Repository.java` | `BillingController`, `BillingService`, `ProcurementController`, `InventoryController`, `AdminController`, `OnboardingService`, `RetailRepository` |
| **Liquibase Changelogs** | `db/changelog/NNN-*.sql` | `001-initial-auth-schema.sql` through `005-contacts.sql` |
| **Frontend App Router** | `app/**/page.tsx`, `layout.tsx`, `error.tsx`, `not-found.tsx` | Lowercase `kebab-case` route folders with Next.js App Router entry files |
| **Frontend Components** | `PascalCase.tsx` | `AuthShell.tsx`, `WorkspaceShell.tsx`, `PermissionMatrix.tsx`, `Cashier.tsx`, `Orders.tsx`, `Intelligence.tsx`, `Insights.tsx` |
| **Frontend Services / Config / Types** | `kebab-case.ts` / `domain.service.ts` / `domain.types.ts` | `api-client.ts`, `auth.service.ts`, `route-access.ts`, `permission-catalog.ts`, `auth.types.ts`, `permission.types.ts` |
| **Documentation** | `docs/<category>/kebab-case.md` | `docs/engineering/*.md`, `docs/specifications/*.md`, `docs/api/*.md`, `docs/audits/*.md`, `docs/deployment/*.md` |
