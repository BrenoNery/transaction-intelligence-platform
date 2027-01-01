# Documentation index

Status: **planned**. The repository holds the project foundation (documentation and service skeletons). No product feature is implemented yet.

| Document | What it answers |
| --- | --- |
| [Functional](funcional/README.md) | What the product does, for whom, and under which rules |
| [Technical](tecnico/README.md) | How the services, data model and infrastructure are organized |
| [Backlog](backlog/pendencias.md) | Epics, acceptance criteria and progress |
| [Decision log](decisoes.md) | Why each relevant choice was made |

## How these documents evolve

- Behavior goes to the functional document, implementation goes to the technical one, and progress goes to the backlog. The same spec is never duplicated across the three.
- Every change updates, in the same branch, whichever of these documents it affects.
- A decision that changes what was agreed is added to the decision log with its date.
