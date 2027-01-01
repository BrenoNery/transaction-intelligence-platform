# Transaction Intelligence Platform

Fintech data pipeline: transaction ingestion in Go, fraud detection in Python, and a React dashboard over PostgreSQL.

## Nature of the project

- Strictly personal portfolio project, aimed at international recruiters. It is not affiliated with any employer or client.
- All data is synthetic. Never add real cards, accounts, customers or credentials.

## Rules

- Every change updates, in the same branch, whichever of the functional, technical and backlog documents it affects. A decision by the project owner that changes what was agreed is added, with its date, to the decision log (`.docs/decisoes.md`).
- Everything in the repository is written in English: documentation, code, comments and commit messages. Talk to the project owner in Brazilian Portuguese.
- The base stack is fixed: Go with Gin, Python with FastAPI, React with Vite, PostgreSQL and Docker Compose. Changing it requires the project owner's decision.
- Never describe a planned feature as existing. Any number in the README must be reproducible with a documented command.
- `docker compose up` must keep working from a clean clone, with no `.env` file.

## Where to look

- Documentation index: `.docs/README.md`
- Backlog: `.docs/backlog/pendencias.md`
- Linear project and facts for the next task: `.claude/proxima-tarefa.md`

## Checks

Go and Python do not need to be installed on the host. Run from the repository root:

```bash
docker run --rm -v "$PWD/services/ingestion:/src" -w /src golang:1.27-alpine sh -c 'test -z "$(gofmt -l .)" && go vet ./... && go test ./...'
```

```bash
docker run --rm -v "$PWD/services/analytics:/src" -w /src -e UV_PROJECT_ENVIRONMENT=/tmp/venv ghcr.io/astral-sh/uv:python3.14-trixie-slim sh -c 'uv sync --locked && uv run ruff check . && uv run ruff format --check . && uv run pytest'
```

```bash
docker run --rm -v "$PWD/apps/dashboard:/app" -v /app/node_modules -w /app node:26-slim sh -c 'npm ci && npm run lint && npx tsc -b --noEmit'
```
