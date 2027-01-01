# RetailFlow demand and reporting APIs

Use the Spring session cookie and the existing CSRF flow for writes. All paths below start with `/api`. Intelligence requires an enabled organization, an active branch and either an administrator in the organization or an assigned manager. Only managers can generate and act on proposals.

## Read operations

- GET `/intelligence/{store}` or `/intelligence/{store}/forecast` returns the existing screen contract plus history length and evaluation where available.
- GET `/intelligence/{store}/performance` returns per-product validation and holdout errors. Missing scores mean insufficient history.
- GET `/intelligence/{store}/seasonality` groups up to 730 completed days of sales by product, calendar month and ISO weekday. Selling days exclude zero-sales days. These are descriptive counts.
- GET `/intelligence/{store}/pricing` and `/intelligence/{store}/restock` return separate projections of the forecast.
- GET `/intelligence/{store}/history?limit=100` lists saved daily snapshots and their latest decision state. Limit 1–1000. Audit logs record transitions.
- GET `/cashier/invoices/{id}/pdf` returns the issuing cashier's printable invoice. The built-in PDF font uses ASCII replacement for unsupported product names. Use browser print for multilingual receipts.
- GET `/manager/{store}/reports.csv?from=2027-01-01&to=2027-01-31` downloads daily numeric totals. Administrators use the equivalent admin prefix. Use a single-currency reporting period.

## Decisions

POST `/intelligence/{store}/recommendations` once per day to snapshot active products. Repeat calls preserve existing decisions. No scheduler is required. Stock takes precedence over a price proposal. Without sales history, only the reorder floor drives replenishment.

POST `/intelligence/{store}/recommendations/{id}/approve` to approve a pending proposal. POST the same prefix with `reject` and JSON `{"reason":"Supplier unavailable"}` to reject an open proposal. POST with `apply` after approval on the same database day. For RESTOCK include `{"supplierId":"<approved supplier account UUID>"}`. This sends an order immediately using the product cost. For PRICE it updates the selling price by a rounded 5% markdown if still above cost and no promotion is active. Recheck the inputs before approval. Changed stock needs or invalid pricing conditions block application. Applied proposals cannot run twice.

## Model

Today is excluded using the database calendar. Missing weeks after the first observed sale count as zero. With at least 16 observed calendar weeks, compare a weighted average, linear time trend and a fitted lag-one regression over up to 12 one-step validation weeks. Select the lowest mean absolute error. Reserve the last four weeks for rolling holdout MAE and RMSE in units, then refit for next week. The maximum input is 52 weeks. Short histories use the original SQL rules. A stockout can suppress observed demand. No external AI account or key is needed.

## Synthetic dataset

The PostgreSQL workflow test loads `backend/src/test/resources/synthetic-history.sql` in a temporary schema and rolls back. Set RF_TEST_URL to a disposable JDBC database as described in backend/README.md and run the Maven test suite. Ordinary startup never imports sample transactions.

For inspection in an **isolated demo database only**, first run migrations and the four-role launcher against that database. In psql connected to that disposable database, from the repository root:

```sql
BEGIN;
SET LOCAL retailflow.synthetic = 'disposable';
\i backend/src/test/resources/synthetic-history.sql
COMMIT;
```

This adds the SIM-365 branch to the demo organization, assigns the demo manager and cashier, and inserts 365 days × 30 SKUs across eight categories, including weekend, quarter and promotional variation. A second import conflicts with the unique branch code. Select this branch in admin intelligence or query its UUID through the API. The generated sales affect organization totals. Never load this fixture into a real store. Synthetic validation does not establish accuracy on real customer demand.

## Phase 5C browser demo

The forecast, seasonality, pricing and replenishment pages use the same light workspace. GET `/api/intelligence/stores` lists active stores within the user's authorized scope. Selecting a report or intelligence branch leaves the checkout store unchanged. The active store retains direct links to product details, editing and draft orders.

### Isolated history mode on Windows

Use this only in a private local development environment with the default demo addresses and local Mailpit. Close the previous demo profiles and stop the Next.js and Spring terminals first. The two Compose projects use the same local ports, so run one at a time. From the project root:

```powershell
docker compose -f .\backend\compose.yaml stop
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-demo.ps1 -WithHistory
```

The switch uses a distinct Compose project, PostgreSQL volume, database named retailflow_history, Redis, Mailpit and Chrome profile directory. It installs psycopg in the demo virtual environment. After normal email onboarding it loads the synthetic fixture once, validates the counts and opens the manager and admin forecast views. The fixture includes 10,950 simulated sales. The starter store remains available for regular checkout in that environment. Never use this demo for real operations.

1. Select SIM-365 and a product. Compare the weekly estimates and validation metrics. Expand Monthly totals under Seasonal Demand.
2. As manager choose Generate daily recommendations. Open Pricing Recommendations or Restock Intelligence, then Review a pending proposal. Approve first, then review the approved row again and confirm the new price or select a supplier and send an order. Rejection requires a reason. Decisions are persistent. A second generation on the same database day preserves them.
3. As administrator refresh the history to inspect decisions. Use Export annual CSV. For custom dates choose the report store and dates on the manager Sales Analytics page. Download PDF is on the cashier receipt.
4. To return to the normal project close demo windows and stop the server terminals. Run `docker compose -p retailflow-history -f .\backend\compose.yaml stop`, then launch the usual script without -WithHistory. Both volumes persist.

For a full automated run, use an empty dedicated retailflow_history database on loopback, not the already populated demo. Follow the live browser setup with psycopg installed, RF_HISTORY_TEST=1, RF_HISTORY_PORT set to its port and POSTGRES_PASSWORD matching the local retailflow database user. The test performs the normal four-role workflow, loads the fixture twice to check idempotency and exercises the history views and exports. Do not run it on a database with existing business data.
