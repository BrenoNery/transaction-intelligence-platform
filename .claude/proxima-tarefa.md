# Next task: project facts

Facts used by the `brenonery-proxima-tarefa` skill to find the queue. This file does not set the order of the work: the current queue in Linear does.

## Linear

- **Workspace:** Breno Nery (`linear.app/breno-nery`)
- **Project:** [Transaction Intelligence Platform](https://linear.app/breno-nery/project/transaction-intelligence-platform-1ffe8a4a9c74) (`P-BRE-4`)
- **Team:** Breno Nery (`BRE`)
- **Assignee:** `brenosilvanery`
- **Milestone:** MVP: fraud detection pipeline

## Documentation

- Functional: `.docs/funcional/README.md`
- Technical: `.docs/tecnico/README.md`
- Backlog: `.docs/backlog/pendencias.md`
- Decision log: `.docs/decisoes.md`

## Scope assumptions

- Each epic (E1 to E8) in the backlog has one Linear issue. E2, E4 and E6 are containers: the actionable work is in their sub-issues, in order.
- An epic with sub-issues moves to **Done** when its last sub-issue is done, because it blocks the next epic.
- The MVP covers E1 to E7. E8, automatic spending categorization, comes after the MVP and has no milestone.
- The base stack is fixed: Go with Gin, Python with FastAPI, React with Vite, PostgreSQL and Docker Compose.
- Everything in the repository is written in English. Conversation with the project owner is in Brazilian Portuguese.
