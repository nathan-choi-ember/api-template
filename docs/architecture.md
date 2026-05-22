# Architecture

This template is built around one idea: **a request flows down through layers,
and a validated result flows back up.** Each layer has a single responsibility
and knows only about the layer directly beneath it. This document explains the
layers, the rules that keep them honest, and why each rule exists.

## The layers

```
CLI            argv  ─►  which operation, with what args
  │
operations/    a domain verb — "get a user's profile"
  │            composes one or more service actions
services/      one backend per external API
  ├ actions/   one typed function per endpoint  ─►  validated, typed data
  └ core/      the plumbing actions are built from
```

### CLI (`src/cli/`)

`citty` parses `argv` and dispatches to an operation's `command`. The CLI owns
nothing but wiring: each operation exports a `command`, and `cli/index.ts`
registers it. Adding an operation to the CLI is one import + one map entry.

### Operations (`src/operations/`)

An operation is a **domain verb** — the unit a user actually wants
(`getUserProfile`). It composes service actions into a domain result, shapes
errors for its caller, and owns the session lifecycle via `withSession`. An
operation is plain async TypeScript; it has no idea HTTP exists.

Operations are where *use cases* live. If you find branching transport logic in
an operation, it belongs in a service.

### Services (`src/services/<name>/`)

A service is everything needed to talk to one external API. It has three parts:

- **`core/`** — plumbing. The HTTP `client`, the `session` lifecycle, shared
  `schemas`, and `types`. Not the public surface.
- **`actions/`** — one directory per endpoint. Each exports a typed async
  function that takes a `Session`, calls `request()`, and returns data
  **validated by a Zod schema**. This is the service's public surface.
- **`testing/`** — helpers for testing this service (see [testing.md](./testing.md)).

The service's `index.ts` barrel re-exports the actions, the session functions,
and the public types — and nothing else.

## The request flow

```
getUserProfile('octocat')                       operation
  └─ withSession(session => …)                  opens + closes the session
       ├─ GetUser(session, 'octocat')           action
       │    └─ request(session, {GET /users/octocat})   core/client → fetch
       │         └─ user.parse(raw)             Zod — raw JSON becomes a typed User
       └─ SearchRepositories(session, {…})      action
            └─ …
  └─ returns { user, topRepositories }          a typed domain object
```

Untyped data (`unknown`, straight from `request()`) exists only *inside* an
action, for the few lines between `fetch` and `schema.parse()`. Everything above
the action layer is typed and validated.

## The hard rules, and why

**1. Operations reach a service only through its barrel.**
An operation imports from `@/services/github`, never from
`@/services/github/core/...`. The barrel is the contract; `core/` is free to be
refactored as long as the barrel holds. This is what lets a service evolve
without breaking its callers.

**2. `request()` is internal — never exported from the barrel.**
If operations could call `request()` directly, every call site would be an
untyped, unvalidated hole in the boundary. Forcing all traffic through typed
actions means *every* response is validated exactly once, in exactly one place.

**3. Every action validates its response with Zod.**
An external API is the least trustworthy input you have. Parsing the response
through a schema at the service boundary means a drift in the upstream payload
fails *here*, loudly, with a precise error — not three layers up as a confusing
`undefined`. See "Schemas" below.

**4. A service never imports an operation or another service.**
Dependencies point one way: down. A service is a leaf. If two services need to
share something, it goes in `src/util/` or `src/types/`. This keeps services
independently testable and independently removable.

## Plain data + free functions

There are no classes here except error types. A `Session` is a record
(`{ host, token? }`), not an object with methods. `createSession`,
`withSession`, and the action functions are free functions that take the data
they need as arguments.

Why: free functions are trivial to test (no construction, no mocking of `this`),
trivial to compose, and trivial to read — the inputs are right there in the
signature. Classes would add ceremony without buying anything here.

## The session lifecycle

`withSession(fn)` is the conventional entry point an operation uses:

```ts
withSession(async (session) => {
  /* …call actions with `session`… */
})
```

It brackets three steps — `createSession` → your function → `closeSession` — so
the session is always cleaned up, even when the function throws.

For GitHub these steps are light: `createSession` just assembles connection
data (GitHub's REST API is stateless), and `closeSession` is a **no-op**. They
are kept anyway as a deliberate **seam**: an API that needs a token-exchange
handshake performs it in `createSession`, and an API that needs to revoke a
token or log out does it in `closeSession`. When you adapt the template to a
stateful API, the lifecycle is already in the right shape.

## Schemas — validate at the boundary

Each action owns a Zod schema for its response, in `actions/<Name>/schema.ts`.
Shared, multi-action schema helpers live in `core/schemas/`.

Two styles, chosen per action:

- **Strict + exhaustive** (`GetUser`). The schema models every field and is
  `.strict()`, so an unexpected key fails as a `ZodError`. Use this when the
  payload is small and stable — drift should be caught immediately.
- **Curated subset** (`SearchRepositories`). The schema models only the fields
  the action consumes; a plain `z.object()` *strips* the rest. Use this when the
  payload is large and sprawling (GitHub's repository object has ~85 fields) and
  modeling all of it would be noise.

Both are valid. The decision is "how much of this payload do I depend on, and
how stable is it?" — make it deliberately, and leave a comment saying why.

## Errors

Each service defines two error types: a domain error (`GithubError`) and a
transport error (`GithubHttpError`, carrying the HTTP status). Both have a
`kind` discriminant so a caller can branch without a chain of `instanceof`.
An operation catches these to translate them — e.g. `getUserProfile` turns a
`GithubHttpError` with status 404 into a friendly `GithubError`.

## Imports & module layout

- Every module is a directory: `<name>/index.ts` + `<name>/index.test.ts`.
- `@/*` is an alias for `src/*` (`tsconfig.json`). Use it for any cross-directory
  import. Use `./sibling` only for a file in the same directory.
- No `../../..` chains, no `.js` extensions, no trailing `/index`.
- `tsx` runs the TypeScript directly — there is no build step. `tsc --noEmit`
  is type-checking only.
