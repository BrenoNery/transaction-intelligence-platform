# Backlog

Legend: `[ ]` not started, `[~]` partial, `[x]` done.

Epics are listed in execution order. Each one is an issue in Linear, in the **Transaction Intelligence Platform** project.

## MVP: fraud detection pipeline

### E1. Data foundation and delivery pipeline

Linear: [BRE-133](https://linear.app/breno-nery/issue/BRE-133) · Functional: [ingestion](../funcional/README.md#1-transaction-ingestion)

- [ ] Versioned SQL migrations, applied automatically by `docker compose up`
- [ ] First migration with the `transactions` table and its constraints
- [ ] Readiness endpoint in both services that checks the database connection
- [ ] GitHub Actions workflow running lint, tests and image builds for the three applications

**Done when:** a clean `docker compose up` creates the schema with no manual step, readiness fails while the database is down and recovers when it returns, and the workflow file runs the same checks that pass locally.

### E2. Transaction ingestion API

Linear: [BRE-134](https://linear.app/breno-nery/issue/BRE-134) · Functional: [ingestion](../funcional/README.md#1-transaction-ingestion) · Depends on: E1

- [ ] Endpoint to submit a transaction, with validation and a clear error format
- [ ] Idempotency guaranteed by the database
- [ ] Batched writes with a bounded queue and backpressure
- [ ] Graceful shutdown that finishes pending writes
- [ ] Structured logs and runtime metrics

**Done when:** concurrent submissions with the same key create exactly one row, a reused key with different content is rejected, and stopping the service under load loses no acknowledged transaction.

### E3. Load generator

Linear: [BRE-135](https://linear.app/breno-nery/issue/BRE-135) · Functional: [load generator](../funcional/README.md#2-load-generator) · Depends on: E2

- [ ] Command with configurable rate, duration and concurrency
- [ ] Realistic legitimate profiles per account
- [ ] Suspicious patterns: card bursts, unusual amounts, implausible locations
- [ ] Separate record of the transactions generated as suspicious
- [ ] Final report with throughput, latency percentiles and errors
- [ ] Reproducible runs from a seed

**Done when:** one documented command sends thousands of transactions, the same seed produces the same data, and the number of accepted transactions matches the rows in the database.

### E4. Fraud detection engine

Linear: [BRE-136](https://linear.app/breno-nery/issue/BRE-136) · Functional: [fraud detection](../funcional/README.md#3-fraud-detection) · Depends on: E3

- [ ] Worker that picks up unassessed transactions without skipping or repeating any
- [ ] Explainable rules for velocity, unusual amount and implausible location
- [ ] Isolation Forest model, versioned together with the rules
- [ ] Combined score, risk level and reasons
- [ ] Alerts for high-risk transactions
- [ ] Precision and recall report

**Done when:** every stored transaction ends up with exactly one assessment per engine version, each flagged transaction shows its reasons, and precision and recall come from a reproducible command.

### E5. Metrics, alerts and reports API

Linear: [BRE-137](https://linear.app/breno-nery/issue/BRE-137) · Functional: [metrics, alerts and reports](../funcional/README.md#4-metrics-alerts-and-reports) · Depends on: E4

- [ ] Financial volume over time, grouped by currency
- [ ] Distribution by merchant category
- [ ] Risk evolution
- [ ] Alert list with filters and pagination
- [ ] Consolidated report for a period

**Done when:** each endpoint is described in the generated OpenAPI document, is covered by tests against a real PostgreSQL, and never adds amounts in different currencies.

### E6. Administrative dashboard

Linear: [BRE-138](https://linear.app/breno-nery/issue/BRE-138) · Functional: [dashboard](../funcional/README.md#5-administrative-dashboard) · Depends on: E5

- [ ] Layout with period selection
- [ ] Charts for financial volume, category distribution and risk evolution
- [ ] Suspicious transactions list with the reasons for each one
- [ ] Loading, empty and error states
- [ ] Accessible charts, usable on small screens

**Done when:** after a load generator run, all four views show data that matches the API, and stopping the analytics service shows an error state instead of a broken page.

### E7. Performance evidence and portfolio presentation

Linear: [BRE-139](https://linear.app/breno-nery/issue/BRE-139) · Functional: [main flow](../funcional/README.md#main-flow) · Depends on: E6

- [ ] Benchmark with documented hardware, command and results
- [ ] Memory usage of the ingestion service under load
- [ ] Detection quality results, with their limitations
- [ ] Dashboard screenshots in the README
- [ ] README reviewed from a clean clone

**Done when:** every number in the README can be reproduced with a documented command, and the project runs from a clean clone with only Docker installed.

## After the MVP

### E8. Automatic spending categorization

Linear: [BRE-140](https://linear.app/breno-nery/issue/BRE-140) · Functional: [categorization](../funcional/README.md#6-automatic-spending-categorization-after-the-mvp) · Depends on: E5

- [ ] Define the category list and how quality will be measured
- [ ] Suggest a category from merchant data
- [ ] Show the suggested category in the API and the dashboard

**Done when:** every transaction can receive a suggested category, and its accuracy is measured against a reference that was not used to build it.

## Open questions

- **Dashboard sign-in.** The MVP assumes no authentication, because all data is synthetic and the project runs locally. This must be revisited before any public deployment.
- **Public demo.** Hosting is not defined. The project currently targets local execution with Docker.
