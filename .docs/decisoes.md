# Decision log

Newest decisions go at the end. A decision is never rewritten: a later entry replaces it and says so.

## 1. Base stack defined by the portfolio roadmap

- **Date:** 2026-12-31
- **Decided by:** project owner
- **Decision:** React with Vite for the dashboard, Go for ingestion, Python with FastAPI for analytics, PostgreSQL as the database, and Docker Compose to run everything with one command.
- **Why:** each language is used where it is strongest. Go handles many concurrent connections with little memory. Python has the most mature ecosystem for statistics and machine learning. A plain SPA is enough for an internal dashboard that needs no SEO or server rendering.
- **Trade-off:** three toolchains to maintain instead of one. Docker hides most of that cost from whoever runs the project.

## 2. Gin as the Go web framework

- **Date:** 2026-12-31
- **Decided by:** project owner
- **Alternatives:** Fiber
- **Decision:** Gin.
- **Why:**
  - Gin is built on `net/http`, so `httptest`, `pprof` and OpenTelemetry work without adapters. Profiling matters here, because the project has to demonstrate low memory usage.
  - Fiber is built on `fasthttp`, which reuses request buffers. Ingestion hands request data to other goroutines for batched writes, so every value kept after the handler would need an explicit copy. Forgetting one causes silent data corruption.
  - The expected bottleneck is writing to PostgreSQL, not HTTP routing. Fiber's advantage in raw HTTP benchmarks would hardly show up.
- **Trade-off:** more allocations per request than Fiber. To be revisited only if profiling shows the HTTP layer as the bottleneck.

## 3. Fraud detection first, spending categorization later

- **Date:** 2026-12-31
- **Decided by:** project owner
- **Decision:** the MVP covers fraud detection. Automatic spending categorization stays in the backlog as its own epic.
- **Why:** the load generator creates suspicious transactions on purpose, so detection quality can be measured with precision and recall. Category charts do not depend on automatic categorization, because each transaction already carries a merchant category.

## 4. Explainable rules combined with Isolation Forest

- **Date:** 2026-12-31
- **Decided by:** project owner
- **Alternatives:** rules only; a supervised classifier
- **Decision:** rules for velocity, unusual amount and implausible location, combined with an Isolation Forest model.
- **Why:** an analyst needs to know why a transaction was flagged, and rules answer that directly. The model covers combinations nobody wrote a rule for. A supervised classifier trained on our own synthetic labels would mostly learn how the generator works, and its results would look better than they are.
- **Trade-off:** results on synthetic data do not predict performance on real transactions. The README must say so next to any metric.

## 5. Documentation and code in English

- **Date:** 2026-12-31
- **Decided by:** project owner
- **Decision:** everything in the repository is written in English, including documentation, code, comments and commit messages. Folder names under `.docs/` stay in Portuguese, because the owner's tooling expects them.
- **Why:** the project is aimed at international recruiters.

## 6. Scaffolding defaults

- **Date:** 2026-12-31
- **Decided by:** chosen while scaffolding, open to change by the project owner
- **Decision and why:**
  - **One repository for all services.** They share the database schema and a single `docker compose up`.
  - **Toolchains inside Docker.** Only Docker is required to run the project.
  - **TypeScript in the dashboard.** API responses become typed contracts.
  - **nginx in front of the SPA, forwarding `/api`.** The browser sees one origin, so there is no CORS setup and no API address baked into the build.
  - **PostgreSQL as the only link between ingestion and analytics.** No message broker until there is evidence that the database cannot handle the load.
