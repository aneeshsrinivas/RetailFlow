# Database, Liquibase & Error Handling Explained

## 1. Liquibase Migrations (`backend/src/main/resources/db/changelog/`)
Hibernate is configured with `ddl-auto: validate` so **Liquibase** is the sole owner of schema changes:
- `001-initial-auth-schema.sql` — `organizations`, `stores`, `accounts`, `store_assignments`
- `002-retail.sql` — `tax_rules`, `suppliers`, `products`, `promotions`, `purchase_orders`, `purchase_items`, `sales`, `sale_items`, `stock_movements`, `audit_logs`, `notifications`
- `003-sale-currency.sql` — `sales.currency`
- `004-intelligence.sql` — Forecast & recommendation persistence
- `005-contacts.sql` — Supplier contact & SLA columns

## 2. Consistent API Error Handling (`GlobalExceptionHandler.java`)
All domain and validation errors return RFC-7807-style `ProblemResponse` JSON (`title`, `status`, `detail`, `instance`, `code`) without leaking Java stack traces, SQL, or session tokens.
- `400 Bad Request` — `@Valid` / Jakarta Bean Validation failures or invalid business arguments (`ApiProblemException`)
- `401 Unauthorized` — Missing/expired `session` cookie or invalid/expired OTP
- `403 Forbidden` — Authenticated user lacks the required role, store assignment, or supplier ownership, or missing/invalid `X-XSRF-TOKEN`

## 3. Key Annotations Quick Reference
- `@RestController` + `@RequestMapping` — Maps HTTP endpoints and serializes return values as JSON.
- `@Valid` + `@RequestBody` — Triggers Jakarta validation on Java `record` DTOs before the controller method runs.
- `@Service` + `@Transactional` — Wraps multi-step database operations in an atomic PostgreSQL transaction (rolls back on runtime exceptions).
- `@RequiredArgsConstructor` — Lombok generates constructor injection for `final` fields (clean, immutable, easy to unit-test with Mockito).
- `OncePerRequestFilter` — Guarantees `SessionFilter` executes at most once per HTTP request.
