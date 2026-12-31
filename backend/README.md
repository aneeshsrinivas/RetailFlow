# RetailFlow Backend

Java 25 + Spring Boot 4.2.0 modular monolith aligned with the `instello/CampusDesk` reference architecture (commit `389c99892da35d64c3fc03c89895af931b47de5eb1d820914becd9674b6c70c4`).

## Prerequisites
- **JDK 25** (`JAVA_HOME` pointing to Temurin/OpenJDK 25)
- **Docker Desktop** (for PostgreSQL 17, Redis 8, Mailpit)

## Local Startup (Windows PowerShell)

1. Copy environment template and generate a 32-byte OTP secret:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) })
   ```
   Paste the generated hex string into `RETAILFLOW_OTP_SECRET=` inside `backend\.env`.

2. Start PostgreSQL, Redis, and Mailpit:
   ```powershell
   cd backend
   docker-compose up -d --wait
   ```

3. Run the backend:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

- **Backend API:** `http://localhost:8080`
- **Mailpit Inbox:** `http://localhost:8025`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **Scalar UI:** `http://localhost:8080/scalar`

## Verification Commands
```powershell
.\mvnw.cmd spotless:check
.\mvnw.cmd --batch-mode --no-transfer-progress "-DfailIfNoTests=true" clean verify
```
