# RetailFlow synopsis audit

Baseline `d027044`. Scope is the 19 epics in the original capstone synopsis. This inventory follows the live screens, Spring controllers and data paths. A route entry alone does not establish a working workflow.

| Role and epic | Baseline implementation | Changes in this review |
|---|---|---|
| Cashier 1 · Billing | POS cart, automatic promotion and tax, invoice, browser print and PDF | Existing workflow retained |
| Cashier 2 · Product lookup | Barcode, SKU, name, availability and selling price | Existing workflow retained |
| Cashier 3 · Payments | Cash or externally confirmed card and UPI with transaction reference. Sale ID protects against retry | Existing workflow retained |
| Cashier 4 · Daily tracking | Cashier-scoped dated transactions, payment totals and receipts | Existing workflow retained |
| Cashier 5 · Alerts | Low stock badges, post-sale notifications, Notify manager on product lookup | Cart now shows projected quantity at or below the reorder level |
| Manager 1 · Inventory | Product creation, editing, categories, stock movements and archival of empty SKUs | Archive preserves invoice history |
| Manager 2 · Monitoring | Low stock filters and units sold | Sales Analytics and Profitability classify fast, average, slow and unsold products over the selected dates |
| Manager 3 · Procurement | Supplier directory, catalog, purchase orders and receiving | Store-specific contact name and phone on supplier detail with audit event |
| Manager 4 · Pricing | Product prices and dated promotions | Existing workflow retained |
| Manager 5 · Analysis | Daily trends, ranked sales, cost of goods, expenses, operating profit and CSV | Movement labels retain unit ranking |
| Manager 6 · Reordering | Thresholds, manager alerts, manual orders and reviewed restock recommendations | Existing workflow retained |
| Supplier 1 · Orders | Assigned orders, accept or reject, order details | Existing workflow retained |
| Supplier 2 · Deliveries | Dispatch, delivery and notes with order status | Deliveries now separates active work from received and rejected orders, with last update time |
| Admin 1 · Accounts | Invite staff, approve suppliers, assign staff, suspend and restore | Exposed permanent deactivation for eligible non-admin accounts, preserving records |
| Admin 2 · Monitoring | Organization audit events | Branch contact edits are audited |
| Admin 3 · Data | Session authentication, scoped authorization and host PostgreSQL export | Corrected Settings guidance, added isolated demo selection and optional restore check. See backend/RECOVERY.md |
| Admin 4 · Reports | Current-month branch revenue and per-store APIs | Date range, transaction counts and organization CSV on dashboard |
| Admin 5 · Configuration | Tax rules, currency, timezone, organization and intelligence switch | Existing workflow retained |
| Admin 6 · Intelligence | Store selection across organization, forecasts, seasonal patterns, price and replenishment suggestions, model evaluation | Operational decisions remain with assigned managers |

## Definitions and operating limits

- Movement uses units relative to the arithmetic mean of products with positive sales. Products without sales are listed separately. The metric measures observed sales, without correcting for stockouts.
- A supplier contact belongs to the selected branch. Editing it never changes a vendor's login or registered profile. GET /api/manager/{store}/contacts and PUT /api/manager/{store}/contacts/{supplierId} use the assigned manager's scope. The PUT body contains name and phone.
- Supply history shows current order outcomes and timestamps. It is not a GPS or carrier event feed.
- Card and UPI settlement happens externally. The cashier records a confirmed payment. The application does not charge payment instruments.
- Use a single currency per reporting period. The sales reports use database calendar days. Forecast quality depends on the available history. SIM-365 is synthetic.
- Database backup and restore require a trusted operator. The browser has no access to raw database dumps. Hosting, scheduled jobs, storage encryption, retention and production mail delivery require deployment configuration.

## Verification

14 Maven tests against local PostgreSQL, 17 Bun tests, production Next build and test type checking passed. Chromium ran the live suite against Spring, PostgreSQL, Redis and Mailpit, including 57 workspace visits across four sessions, supplier profile isolation, checkout and retries, report downloads, recommendation decisions, suspension, restoration, deactivation and logout. The browser run used cash. Card and UPI recording were inspected in code. Windows PowerShell and the Docker backup/restore operation were not exercised in the Linux test environment.
