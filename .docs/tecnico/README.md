# Technical documentation

Status: **planned**, except where a section is marked as **in place**. Reasons behind each choice are in the [decision log](../decisoes.md).

## Architecture

```mermaid
flowchart TB
    LG["Load generator<br/>Go + Goroutines"] -->|HTTP| ING["Ingestion service<br/>Go + Gin"]
    ING -->|batched writes| PG[("PostgreSQL")]
    PG -->|unassessed transactions| WK["Analytics worker<br/>Python"]
    WK -->|risk assessments, alerts| PG
    PG -->|aggregations| API["Analytics API<br/>Python + FastAPI"]
    API -->|JSON| UI["Admin dashboard<br/>React + Vite"]
```

| Component | Stack | Responsibility |
| --- | --- | --- |
| Ingestion service | Go, Gin | Validate, deduplicate and store transactions |
| Load generator | Go | Produce concurrent synthetic traffic and measure the result |
| Analytics service | Python, FastAPI | Score transactions, raise alerts, serve metrics and reports |
| Admin dashboard | React, Vite, TypeScript, Recharts | Present charts, indicators and alerts |
| Database | PostgreSQL | Single source of truth and the only contract between ingestion and analytics |

The services do not call each other. Ingestion keeps accepting transactions while analytics is stopped, and analytics catches up when it returns.

## Repository layout

**In place:**

```text
.
├── .docs/                  Documentation
├── apps/
│   └── dashboard/          React SPA, served by nginx in Docker
├── services/
│   ├── ingestion/          Go module
│   │   ├── cmd/api/        HTTP server entry point
│   │   └── internal/       Private packages
│   └── analytics/          Python package
│       ├── src/analytics/
│       └── tests/
└── docker-compose.yml
```

**Planned:** `services/ingestion/cmd/loadgen/` for the load generator, and `db/migrations/` for the versioned SQL schema shared by both services.

## Runtime (in place)

`docker compose up` starts four containers. Host ports can be changed in `.env`.

| Container | Host port | Internal port | Notes |
| --- | --- | --- | --- |
| `postgres` | 5433 | 5432 | Data kept in a named volume. 5433 avoids clashing with a local PostgreSQL |
| `ingestion` | 8080 | 8080 | `GET /healthz` |
| `analytics` | 8000 | 8000 | `GET /healthz` |
| `dashboard` | 3000 | 80 | nginx serves the SPA and forwards `/api/*` to `analytics`, removing the `/api` prefix |

`/healthz` only says that the process is up. It does not check the database yet.

Both services already receive `DATABASE_URL`, but neither opens a database connection yet.

Libraries enter the project with the epic that first uses them: `pgx` with ingestion, a PostgreSQL driver and scikit-learn with fraud detection, Recharts with the dashboard.

## Planned data model

No table exists yet. Names and types are the starting point for the first migration.

**`transactions`** (written by ingestion)

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `bigint` identity | Primary key |
| `idempotency_key` | `text` | Unique |
| `request_hash` | `bytea` | Detects a reused key with different content |
| `account_id` | `text` | |
| `card_token` | `text` | Token only, never a card number |
| `amount` | `numeric(18,4)` | Never floating point |
| `currency` | `char(3)` | ISO 4217 |
| `merchant_name`, `merchant_category` | `text` | |
| `country` | `char(2)` | ISO 3166-1 |
| `latitude`, `longitude` | `double precision` | Optional |
| `occurred_at` | `timestamptz` | Informed by the client |
| `received_at` | `timestamptz` | Set by the platform |

**`risk_assessments`** (written by analytics)

| Column | Type | Notes |
| --- | --- | --- |
| `transaction_id` | `bigint` | References `transactions` |
| `engine_version` | `text` | Unique together with `transaction_id` |
| `score` | `smallint` | 0 to 100 |
| `risk_level` | `text` | `low`, `medium` or `high` |
| `reasons` | `jsonb` | Rules triggered and the model's contribution |
| `assessed_at` | `timestamptz` | |

**`alerts`** (written by analytics): one row per high-risk transaction, unique by transaction, so a new engine version does not duplicate alerts.

## Design notes for the epics

### Ingestion

- The unique constraint on `idempotency_key` is what guarantees no duplicates. A check in application code alone would fail under concurrency.
- Concurrent requests are grouped into multi-row writes by a bounded set of goroutines. A request is answered only after its batch is committed, so a crash never loses an acknowledged transaction.
- When the internal queue is full, the API answers `503` with `Retry-After` instead of growing memory without limit.

### Fraud detection

- The worker selects transactions that have no assessment for the current engine version. It does not rely on "last seen id", because concurrent transactions can commit out of order and a cursor would skip some of them.
- `FOR UPDATE SKIP LOCKED` allows more than one worker without assessing the same transaction twice.
- Rules run first and produce readable reasons. Isolation Forest, an unsupervised anomaly detection model, adds a score for unusual combinations.
- Quality is measured as precision and recall against the record kept by the load generator, on data not used to fit the model.

### Dashboard

- The browser only talks to its own origin. nginx (in Docker) and the Vite dev server (in development) forward `/api` to the analytics service, so no CORS setup is needed.
