# CLAUDE.md

Guidance for Claude Code — and any LLM agent — working in this repository.
This file is the hub: it orients you and links to the deeper docs. Read the
linked doc before doing substantial work in that area.

## What this is

`api-template` is a starting point for building **CLI-driven integrations
against external HTTP APIs** in TypeScript. It ships one worked example — a
small client for the [GitHub REST API](https://docs.github.com/rest) — that
exercises every layer end-to-end and runs with no secrets:

```bash
npm install
npm run dev get-user-profile octocat
```

To use the template for a real project, copy the example service's shape for
your own API, then delete `src/services/github/` and `src/operations/getUserProfile/`.

## Architecture in one screen

Four layers. Each depends only on the layer below it.

```
src/cli/            Parses argv, dispatches to an operation. (citty)
src/operations/     High-level domain verbs. Compose service actions.
src/services/       One directory per external API backend.
   <service>/core/      Plumbing: HTTP client, session, shared schemas, types.
   <service>/actions/   One typed function per endpoint. Validates with Zod.
   <service>/testing/   Test helpers for this service, binned by concern.
src/util/           Cross-cutting helpers (logger, env loading).
src/types/          Domain types shared across more than one operation.
```

**Hard rules** — the layering only holds if these hold:

1. An operation reaches a service **only through its barrel** (`services/<name>/index.ts`)
   — that is, through typed action functions. It never imports the service's `core/`.
2. `core/client`'s `request()` is the only place `fetch` is called. It is
   deliberately **not exported** from the service barrel.
3. Every action validates its HTTP response with a Zod schema before returning.
   Unvalidated, untyped data never escapes a service.
4. A service never imports an operation, the CLI, or another service.

The reasoning behind every rule is in **[docs/architecture.md](./docs/architecture.md)** —
read it before adding or restructuring code.

## Project structure

```
src/
├── cli/index.ts                  CLI entry — registers operations as subcommands.
├── operations/
│   └── getUserProfile/           example operation (+ its citty command).
├── services/
│   └── github/                   example service — see its own README.md.
│       ├── index.ts              public barrel (operations import only this).
│       ├── core/                 types · client · session · schemas.
│       ├── actions/              GetUser · SearchRepositories.
│       └── testing/              test helpers, binned by concern.
├── types/index.ts                cross-operation domain types (stub).
└── util/
    ├── env/index.ts              loadEnv() — dotenv + log level.
    └── logger/index.ts           createLogger(tag) — consola wrapper.

dev-utils/scaffold-action.ts      one-off tooling, run directly with tsx.
docs/                             architecture · testing · extending guides.
specs/                            design docs & in-progress work plans.
bruno/                            Bruno collection for manual API testing.
```

Every module is a directory with an `index.ts` and a colocated `index.test.ts`.

## Conventions

- **Modules are directories.** A module is `<name>/index.ts`; its test is
  `<name>/index.test.ts` beside it. Test fixtures live in `<name>/__fixtures__/`.
- **A service barrel is its public surface.** `index.ts` re-exports what callers
  may use and nothing else. Plumbing (`core/client`) stays unexported.
- **Imports.** `@/...` (alias for `src/`) for anything cross-directory;
  `./sibling` for a same-directory file. No deep `../../..` chains, no `.js`
  extensions, no trailing `/index`.
- **Plain data + free functions.** No classes except error types. A `Session`
  is a record; `createSession` / `withSession` are functions.
- **Validate at the boundary.** External responses are parsed with Zod in the
  action layer — see [docs/architecture.md](./docs/architecture.md).
- **Naming.** Service actions are `PascalCase` (`GetUser`) — they mirror an API
  endpoint. Operations are `camelCase` verbs (`getUserProfile`).
- **No build step.** `tsx` runs everything (dev, tests); `tsc --noEmit` only
  type-checks. There is no `dist/`.
- **Formatting + linting** is [Biome](https://biomejs.dev): 2-space indent, 100
  columns, single quotes, semicolons as-needed, no trailing commas. Run
  `npm run check` before committing.

## Development commands

| Command | What it does |
| --- | --- |
| `npm run dev` | List the available CLI commands. |
| `npm run dev get-user-profile <username>` | Run the example operation. |
| `npm test` | Run the test suite (`node:test` via `tsx`). |
| `npm run test:coverage` | Tests + enforce the 95% line / 85% branch gate. |
| `npm run typecheck` | Type-check with `tsc --noEmit`. |
| `npm run check` | Biome lint + format, writing safe fixes. |
| `npm run check:ci` | Biome in CI mode (no writes). |
| `npm run scaffold:action <service> <Name>` | Generate a new action skeleton. |

`CONSOLA_LEVEL=<0-5>` controls log verbosity (4 = debug, 5 = trace).

## Extending the template

Step-by-step recipes — adding an action, an operation, or a whole new service —
are in **[docs/extending.md](./docs/extending.md)**. Plan non-trivial work as a
spec first: see **[specs/README.md](./specs/README.md)**.

## Map of the docs

| Document | Read it for |
| --- | --- |
| [docs/architecture.md](./docs/architecture.md) | The layer model and the *why* behind every rule. |
| [docs/testing.md](./docs/testing.md) | How tests are layered, the binned helpers, the coverage gate. |
| [docs/extending.md](./docs/extending.md) | Recipes for new actions, operations, and services. |
| [src/services/github/README.md](./src/services/github/README.md) | The example service, as a reference to copy. |
| [bruno/README.md](./bruno/README.md) | Manual API testing with Bruno. |
| [specs/README.md](./specs/README.md) | The planning workflow for non-trivial changes. |
