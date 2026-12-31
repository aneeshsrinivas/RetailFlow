# RetailFlow — Retail Billing, Inventory & Sales Intelligence

Enterprise light-mode SaaS frontend built with **Next.js App Router**, **TypeScript (strict)**, **Tailwind CSS**, **Zustand**, **TanStack Query**, and **Bun**.

## Project Structure

- `frontend/` — Unified Next.js App Router application containing all 58 screen references
- `backend/` — Reserved for the future Spring Boot 4.2.0 / Java 25 / PostgreSQL / Redis backend
- `docs/` — Architecture, audit, asset mapping, and proposed API contract documentation
- `stitch_retailflow_retail_management_platform/` — Original read-only Google Stitch export (58 screens, untouched)

## Quick Start

```bash
cd frontend
bun install
bun run dev
```

Open [http://localhost:3000/dev/screens](http://localhost:3000/dev/screens) to browse all 58 mapped screens.

## Environment Variables (`frontend/.env.example`)

- `NEXT_PUBLIC_API_BASE_URL=/api`
- `SPRING_BOOT_API_URL=http://localhost:8080`
- `NEXT_PUBLIC_USE_MOCKS=true`

## Documentation

- [Stitch Source Audit](docs/audits/stitch-source-audit.md)
- [Asset Mapping & Deduplication](docs/audits/asset-mapping.md)
- [Proposed Spring Boot API Contracts](docs/api/proposed-api-contracts.md)
