# Transaction Intelligence Platform

A fintech data pipeline that ingests a high volume of simulated financial transactions, scores each one for fraud risk, and shows the result in an administrative dashboard.

It is a portfolio project about three engineering problems: **high-throughput ingestion in Go**, **explainable fraud detection in Python**, and **keeping services decoupled around PostgreSQL**. All data is synthetic.

> **Project status: foundation.** The services start and answer health checks. The features below are planned and tracked in the [backlog](.docs/backlog/pendencias.md).

## Overview

| Capability | Description | Status |
| --- | --- | --- |
| **Transaction ingestion** | Go API with validation, idempotency and batched writes | Planned |
| **Load generator** | Concurrent Go command that sends legitimate and suspicious traffic | Planned |
| **Fraud detection** | Python worker that combines explainable rules with anomaly detection | Planned |
| **Metrics and alerts API** | FastAPI endpoints for volume, categories, risk and alerts | Planned |
| **Admin dashboard** | React charts and a list of suspicious transactions | Planned |
| **Spending categorization** | Automatic category suggestion, after the MVP | Planned |

## Architecture

This is the target design. Today, each service runs on its own and only exposes a health check.

```mermaid
flowchart TB
    LG["Load generator<br/>Go + Goroutines"] -->|HTTP| ING["Ingestion service<br/>Go + Gin"]
    ING -->|batched writes| PG[("PostgreSQL")]
    PG -->|unassessed transactions| WK["Analytics worker<br/>Python"]
    WK -->|risk assessments, alerts| PG
    PG -->|aggregations| API["Analytics API<br/>Python + FastAPI"]
    API -->|JSON| UI["Admin dashboard<br/>React + Vite"]
```

Ingestion and analytics never call each other. If analytics stops, ingestion keeps accepting transactions, and analytics catches up when it returns.

## How to Run

The only requirement is [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

```bash
docker compose up --build
```

| Service | Address |
| --- | --- |
| Dashboard | http://localhost:3000 |
| Ingestion API | http://localhost:8080/healthz |
| Analytics API | http://localhost:8000/docs |
| PostgreSQL | `localhost:5433` |

To change a port or the local database credentials, copy `.env.example` to `.env` and edit it.

To stop everything, run `docker compose down`. Add `-v` to also delete the database volume.

## Engineering Decisions

**Why Go and Goroutines for ingestion?** Receiving thousands of transactions per second means handling many connections that mostly wait for the database. Goroutines make each of them cheap, and the same language also serves the load generator.

**Why Gin and not Fiber?** Gin is built on Go's standard `net/http`, so profiling, tracing and testing tools work without adapters. Fiber is faster in raw HTTP benchmarks, but it reuses request buffers, which is risky when data is handed to other goroutines for batched writes. The expected bottleneck is the database, not the router.

**Why Python and FastAPI for fraud analysis?** Python has the most mature ecosystem for statistics and machine learning. FastAPI adds typed contracts and generates the API documentation from the code.

**Why rules and a model together?** Rules tell an analyst exactly why a transaction was flagged. Isolation Forest, an anomaly detection model, covers unusual combinations that nobody wrote a rule for.

**Why a separate React and Vite application?** An internal dashboard needs no SEO or server rendering. A static SPA is simple to serve and can change without touching the services.

**Why PostgreSQL between the services?** A unique constraint guarantees that a retried transaction is stored only once, even under concurrency. Using the database as the contract also avoids operating a message broker before there is evidence that one is needed.

The full reasoning, with alternatives and trade-offs, is in the [decision log](.docs/decisoes.md).

## Documentation

- [Functional](.docs/funcional/README.md): what the product does and its rules
- [Technical](.docs/tecnico/README.md): architecture, layout and planned data model
- [Backlog](.docs/backlog/pendencias.md): epics and acceptance criteria
- [Decision log](.docs/decisoes.md): why each choice was made
