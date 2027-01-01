# RetailFlow Backend

Java 25 + Spring Boot 4.2.0 modular monolith aligned with the `instello/CampusDesk` reference architecture (commit `389c99892da35d64c3fc03c89895af931b47de5eb1d820914becd9674b6c70c4`).

## Prerequisites
- **JDK 25** (`JAVA_HOME` pointing to Temurin/OpenJDK 25)
- **Docker Desktop** (for PostgreSQL 17, Redis 8, Mailpit)

## Local Startup (Windows PowerShell)

Run from the repository root with Docker Desktop running. Back up existing store data before applying migrations. The helper creates backend/.env only when absent, sets local SMTP to 1026 and starts Compose and Spring. Use it only against local development data.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\backend\start-local.ps1
```

In a second terminal from the root run

```powershell
Set-Location frontend
$env:NEXT_PUBLIC_USE_MOCKS="false"
$env:NEXT_PUBLIC_API_BASE_URL="/api"
$env:SPRING_BOOT_API_URL="http://localhost:8080"
bun install --frozen-lockfile
bun run dev
```

Open http://localhost:3000/login and use RETAILFLOW_ADMIN_EMAIL from backend/.env. The default for a new local install is admin@retailflow.test. Existing administrators retain their accounts. Run backend/backup.ps1 with the local database up for a PostgreSQL custom archive in your home folder. Keep private copies outside Git. Test restores in an isolated database.

- **Backend API:** `http://localhost:8080`
- **Mailpit Inbox:** `http://localhost:8026`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **Scalar UI:** `http://localhost:8080/scalar`

## Verification Commands
```powershell
.\mvnw.cmd spotless:check
.\mvnw.cmd --batch-mode --no-transfer-progress "-DfailIfNoTests=true" clean verify
```

The PostgreSQL workflow test runs only when RF_TEST_URL is set to a disposable JDBC database with permission to create schemas. Credentials can be supplied in the JDBC URL. It creates a random schema and rolls back. Do not use production credentials.

## API walkthrough for Apidog

Import /v3/api-docs from the backend. Use a separate cookie jar per role. All paths below follow /api. Before each write GET /csrf and supply the returned token as X-XSRF-TOKEN with the cookie jar. For each role POST /auth/code with email, read the inbox, POST /auth/verify with email and code as strings, then GET /auth/session. Use UUIDs from responses in place of angle brackets.

1. Admin POST /admin/stores with {"code":"BLR","name":"Central","active":true} and POST /admin/taxes with {"name":"Demo","rate":5}.
2. Admin POST /admin/invitations with {"fullName":"Store Manager","email":"manager@example.test","role":"MANAGER","storeId":"<store>"}. Repeat with a distinct CASHIER email. Open each mail link in a signed-out browser and confirm. Alternatively POST /onboarding/accept with {"token":"<value after #token=>"}.
3. POST /onboarding/apply with {"organization":"retailflow","email":"supplier@example.test","fullName":"Vendor","business":"Farm","phone":"1234567890","address":"Bengaluru","categories":"Dairy"}. Confirm the email. Admin GET /admin/supplier-approvals then PATCH /admin/users/<account>/status with {"status":"ACTIVE"}.
4. Manager POST /manager/<store>/products with {"name":"Milk","sku":"MILK","barcode":"123","category":"Dairy","price":50,"cost":40,"taxId":"<tax>","reorderLevel":3}.
5. Manager POST /manager/<store>/orders with {"supplierId":"<supplier account>","items":[{"productId":"<product>","quantity":5,"unitCost":40}]}.
6. Supplier PATCH /supplier/orders/<order> with {"state":"ACCEPTED"} then {"state":"DISPATCHED"}. Manager POST /manager/<store>/orders/<order>/receive with {"receiptId":"<fresh UUID>","productId":"<product>","accepted":5,"damaged":0}.
7. Cashier POST /cashier/<store>/sales with {"saleId":"<fresh UUID>","payment":"CASH","items":[{"productId":"<product>","quantity":2}]}. Retry with the same ID and body. Expect three remaining units. CARD and UPI record an externally confirmed payment and require reference. No gateway funds movement is performed.
8. Manager GET /manager/<store>/reports?from=2026-01-01&to=2027-12-31 using dates that include the sale. GET /intelligence/<store> as manager or admin. The current day is excluded. The model fits a linear weekly trend over up to eight weeks once four weekly buckets exist, otherwise returns a weighted baseline or NO_DATA. Training R² is not an accuracy guarantee. Weekday weights and markdown suggestions are heuristics. Managers review proposed quantities and prices and submit normal orders or product edits.
9. Admin GET /admin/reports with the same date range and GET /admin/audit-logs. All roles GET /notifications and POST /auth/sign-out.

## Scope

The frontend uses Spring APIs in live mode. To start both services from the project root on Windows with Docker Desktop running, use `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start-retailflow.ps1`. Stop both PowerShell processes with Ctrl+C. Use your local development database only. The service uses the existing Spring authentication and JPA account model plus parameterized JDBC for transactional retail queries. Reporting uses the PostgreSQL session date. This build does not automate backup scheduling, settlement, model monitoring or approval history for recommendations.

## Demo workflow

1. Sign in with the bootstrap admin and use the OTP in Mailpit. Add a store in Store Branches and a tax rule in System Settings.
2. Invite a manager and cashier for that branch. Open their links from Mailpit in separate browser profiles and sign in with the corresponding OTP.
3. Register a supplier from the sign-in page. Confirm their email, then approve the application from the administrator workspace.
4. Add a product as manager. Create a purchase order for the approved supplier. Sign in as supplier, accept the order and mark it dispatched. Receive the goods as manager.
5. Search for the SKU in POS and add it to the bill. Choose cash to test the receipt without an external payment provider. Check stock, transactions and profitability. Forecasts intentionally ignore today's unfinished sales.

## Browser regression

From frontend, run `bun test`, `bun run typecheck`, `bun run typecheck:tests`, `bun run build` and `bun run start --hostname 127.0.0.1`. In another frontend terminal, install Python Playwright in a virtual environment with `python -m pip install playwright`, then `python -m playwright install chromium` and `python tests/browser/routes.py`. The browser suite intercepts API traffic with fixtures to exercise route rendering, navigation, access restrictions and the checkout request. Run the PostgreSQL test and the demo workflow separately for real service verification.

### Live four-role regression

Use a **fresh disposable local database**, isolated Redis and an empty local Mailpit inbox on port 8026. This test creates accounts, inventory, a purchase order and a cash sale, and changes settings and account status. Keep the data separate from any store or demo you want to retain. Use the backend setup above with `RETAILFLOW_ADMIN_EMAIL=admin@retailflow.test` and SMTP pointed to Mailpit. Start Spring on 8080 and the production frontend on 127.0.0.1 port 3000 with mocks disabled. With Python Playwright and Chromium installed as above, run from frontend in PowerShell.

```powershell
$env:RF_LIVE_TEST = "1"
$env:RF_ORIGIN = "http://127.0.0.1:3000"
$env:RETAILFLOW_ADMIN_EMAIL = "admin@retailflow.test"
python tests/browser/live.py
```

The test reads real invitation and verification emails from Mailpit. Each role gets its own browser context. Start with fresh test services for each run.

### Four Chrome windows on Windows

For a local test installation only, run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-demo.ps1` from the repo root. Requires Docker Desktop, Java 25, Bun, Python 3 with pip and venv, Google Chrome and the default local ports. Use only with private local services, the default admin@retailflow.test bootstrap and no external database or mail overrides. Stop old frontend processes before updating. The launcher reuses running servers and installs Playwright in a dedicated local virtual environment.

The launcher reads new messages from Mailpit, authenticates as the demo administrator and creates a branch if none exists. It invites missing manager and cashier accounts, registers the demo supplier, resends unresolved invitations and approves the pending supplier@retailflow.test application. Those changes persist. It leaves rejected and suspended accounts alone. Each role gets a dedicated profile under %LOCALAPPDATA%\RetailFlow\ChromeProfiles and a recipient search in the same local inbox. Filters provide no mailbox isolation. Keep the terminal open. Press Enter there to close demo browsers. Stop the server terminals separately with Ctrl+C.
