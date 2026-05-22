# api-template

A layered TypeScript template for building **CLI-driven integrations against
external HTTP APIs**.

It ships one worked example — a small [GitHub REST API](https://docs.github.com/rest)
client — that exercises every layer end-to-end and runs with no secrets.

## Quick start

```bash
npm install
npm run dev get-user-profile octocat
```

That fetches a GitHub user and their most-starred repositories. To raise the
GitHub rate limit, `cp .env.example .env.development` and set `GITHUB_TOKEN`.

## Commands

```bash
npm run dev                 # list CLI commands
npm run dev -- --help       # CLI help
npm test                    # run the test suite
npm run test:coverage       # tests + coverage gate
npm run typecheck           # tsc --noEmit
npm run check               # Biome lint + format
```

See [`CLAUDE.md`](./CLAUDE.md) for the full command list.

## Using this as a template

1. Read [`CLAUDE.md`](./CLAUDE.md) — the architecture, layer rules, and conventions.
2. Copy `src/services/github/` as the shape for your own API — recipes in
   [`docs/extending.md`](./docs/extending.md).
3. Delete the GitHub example (`src/services/github/`,
   `src/operations/getUserProfile/`) once your own service is in place.

## Where things live

- `src/` — application code. Layout and layer rules are in [`CLAUDE.md`](./CLAUDE.md).
- `docs/` — [architecture](./docs/architecture.md), [testing](./docs/testing.md),
  and [extending](./docs/extending.md) guides.
- `specs/` — design docs and in-progress work plans. See [`specs/README.md`](./specs/README.md).
- `bruno/` — [Bruno](https://www.usebruno.com/) collection for manual API
  testing. See [`bruno/README.md`](./bruno/README.md).
- `dev-utils/` — standalone one-off tooling, run with `tsx`.
