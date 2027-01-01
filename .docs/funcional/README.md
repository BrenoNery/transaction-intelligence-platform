# Functional documentation

Status: **planned**. Everything below describes intended behavior.

## Vision

Transaction Intelligence Platform receives a high volume of simulated financial transactions, scores each one for fraud risk, and gives a risk team a single dashboard to see what is happening and what needs attention.

It is a personal portfolio project. All data is synthetic: no real customers, cards, accounts or payments.

## Audience

| Who | What they need |
| --- | --- |
| Risk analyst | See which transactions look suspicious, and why |
| Operations administrator | Follow financial volume, category distribution and risk over time |
| Client system (simulated) | Send transactions quickly and retry safely without creating duplicates |

## Modules

### 1. Transaction ingestion

Accepts transactions from client systems.

A transaction carries: account, tokenized card reference, amount, currency, merchant, merchant category, location and the moment it occurred.

Rules:

- **Validation.** Amount must be positive, the currency must be a valid ISO 4217 code, and mandatory fields must be present. An invalid transaction is rejected with the list of problems found and is never stored.
- **Idempotency.** Every submission carries an idempotency key. Repeating a key with the same content returns the original result without creating a second transaction. Reusing a key with different content is rejected as a conflict.
- **Durability.** A transaction is only acknowledged as accepted once it is safely stored.
- **Card data.** Only a token is accepted as card reference. Full card numbers are never accepted or stored.

### 2. Load generator

Simulates client systems to exercise the platform.

- Sends thousands of concurrent transactions, with configurable rate, duration and concurrency.
- Mixes legitimate behavior with suspicious patterns: bursts on the same card, amounts far from the account's habit, and locations that are impossible to reach in the elapsed time.
- Produces a separate record of which transactions were generated as suspicious. That record is used only to measure detection quality and is never sent to the ingestion API.
- Reports throughput, latency percentiles and errors at the end of a run.

### 3. Fraud detection

Gives every stored transaction a risk assessment.

- The assessment has a score from 0 to 100, a risk level (low, medium, high) and the reasons behind it.
- Explainable rules cover velocity, unusual amount and implausible location. An anomaly detection model covers combinations that the rules do not describe.
- A high-risk transaction creates an alert.
- Each assessment records which version of the rules and model produced it.
- A transaction is assessed once per version. Reprocessing does not duplicate alerts.

### 4. Metrics, alerts and reports

Exposes consolidated information to the dashboard.

- Financial volume over time, distribution by merchant category, and risk evolution.
- List of alerts, with filters by period and risk level.
- Consolidated report for a chosen period.
- Amounts in different currencies are never added together.

### 5. Administrative dashboard

Shows the information from module 4 to analysts and administrators.

- Charts for financial volume, category distribution and risk evolution.
- List of suspicious transactions, with the reasons for each one.
- Explicit loading, empty and error states.

### 6. Automatic spending categorization (after the MVP)

Suggests a spending category from the transaction's merchant data. In the MVP, category charts use the category already sent with the transaction.

## Main flow

1. A client system, or the load generator, submits a transaction.
2. Ingestion validates it, checks the idempotency key and stores it.
3. Fraud detection picks up transactions that have not been assessed and records the risk assessment.
4. High-risk transactions generate alerts.
5. The dashboard shows updated indicators and alerts.

## Out of scope for the MVP

- Real payment processing, real financial data, or integration with banks and card networks.
- Blocking or approving a transaction in real time. The platform analyzes transactions after they are stored.
- Currency conversion.
- Automatic spending categorization (module 6).
- User accounts and sign-in. This is a working assumption: see [open questions](../backlog/pendencias.md#open-questions).
