# Phase 4A — Verification & Architecture Summary

- **Reference Repository:** `https://github.com/instello/CampusDesk`
- **Reference Commit Inspected:** `389c99892da35d64c3fc03c89895af931b47de5eb1d820914becd9674b6c70c4`
- **Stack:** Java 25, Spring Boot 4.2.0, PostgreSQL 42.7.15, Redis, Spring Mail, Liquibase, Springdoc Scalar 3.2.1, Spotless 3.11.0 (Google Java Format 1.30.0).

## Architectural Annotations Explained (Mentor Review Guide)
- `@RestController` (`AuthController`, `CsrfController`): Exposes JSON/HTTP endpoints.
- `@Service` (`AuthService`): Coordinates OTP generation, verification, and session lookup.
- `@Repository` (`AccountRepository`): Extends `JpaRepository<Account, UUID>` for PostgreSQL persistence.
- `@Entity` (`Account`): Maps `accounts` table with `UserRole` and `AccountStatus`.
- `@Transactional` (`AuthService.verify`, `AdministratorBootstrap.run`): Ensures atomic DB updates.
- `@Valid` + `@RequestBody` + Java `record` (`CodeRequest`, `VerifyRequest`): Validates incoming JSON payloads cleanly.
- `@Configuration` + `@Bean` (`SecurityConfig`): Defines stateless security filter chains, CSRF, and 401/403 JSON responses.
- `OncePerRequestFilter` (`SessionFilter`): Resolves the `session` cookie from Redis once per request.
- Constructor injection (`@RequiredArgsConstructor`): Immutable, testable dependency injection without field injection.
