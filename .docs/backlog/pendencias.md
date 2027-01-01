# Backlog

Legend: `[ ]` not started, `[~]` partial, `[x]` done.

Epics are listed in execution order. Each one is an issue in Linear, in the **Transaction Intelligence Platform** project. E2, E4 and E6 are split into sub-issues, done in order, with one pull request each.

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

- [ ] **E2.1** ([BRE-141](https://linear.app/breno-nery/issue/BRE-141)): Endpoint to submit a transaction, with validation, a clear error format and structured logs
- [ ] **E2.2** ([BRE-142](https://linear.app/breno-nery/issue/BRE-142)): Idempotency guaranteed by the database
- [ ] **E2.3** ([BRE-143](https://linear.app/breno-nery/issue/BRE-143)): Batched writes with a bounded queue, backpressure and a graceful shutdown that finishes pending writes
- [ ] **E2.4** ([BRE-144](https://linear.app/breno-nery/issue/BRE-144)): Runtime metrics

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

- [ ] **E4.1** ([BRE-145](https://linear.app/breno-nery/issue/BRE-145)): Worker that picks up unassessed transactions without skipping or repeating any, with the velocity rule
- [ ] **E4.2** ([BRE-146](https://linear.app/breno-nery/issue/BRE-146)): Rules for unusual amount and implausible location, combined score, risk level, reasons, and alerts for high-risk transactions
- [ ] **E4.3** ([BRE-147](https://linear.app/breno-nery/issue/BRE-147)): Precision and recall report, with the rules alone as the baseline
- [ ] **E4.4** ([BRE-148](https://linear.app/breno-nery/issue/BRE-148)): Isolation Forest model, versioned together with the rules and compared with the baseline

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

- [ ] **E6.1** ([BRE-149](https://linear.app/breno-nery/issue/BRE-149)): Layout with period selection, financial volume chart, and reusable loading, empty and error states
- [ ] **E6.2** ([BRE-150](https://linear.app/breno-nery/issue/BRE-150)): Charts for category distribution and risk evolution
- [ ] **E6.3** ([BRE-151](https://linear.app/breno-nery/issue/BRE-151)): Suspicious transactions list with the reasons for each one

**Done when:** every view is accessible and usable on small screens, all four show data that matches the API after a load generator run, and stopping the analytics service shows an error state instead of a broken page.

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
