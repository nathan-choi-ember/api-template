# Extending the template

Recipes for the three things you will do most: add an action, add an operation,
add a service. Read [architecture.md](./architecture.md) first — these recipes
assume the layer model.

## Add an action to an existing service

An **action** is one typed endpoint wrapper. Scaffold it:

```bash
npm run scaffold:action github GetRepository
```

That creates `src/services/github/actions/GetRepository/` with four stub files.
Then:

1. **`index.ts`** — set the HTTP `method` and `path`, and the parameters the
   action accepts. Map them onto the path, query, or body.
2. **`schema.ts`** — model the response. Choose strict-and-exhaustive or a
   curated subset (see [architecture.md](./architecture.md), "Schemas"); leave a
   comment saying which and why.
3. **`__fixtures__/<Name>.json`** — replace the stub with a real captured
   response. `curl` the endpoint, or use the Bruno collection.
4. **`index.test.ts`** — assert params → request mapping, a happy-path decode,
   and a schema-drift `ZodError`. See [testing.md](./testing.md).
5. **Export it** from `src/services/github/index.ts` so operations can reach it.

## Add an operation

An **operation** is a domain verb composed from actions, plus a CLI command.

1. Create `src/operations/<name>/index.ts`. Export an async function that calls
   `withSession` and composes one or more actions:

   ```ts
   export async function getThing(id: string): Promise<Thing> {
     return withSession(async (session) => {
       const raw = await GetThing(session, id)
       return shape(raw)
     })
   }
   ```

2. In the same file, export a citty `command`:

   ```ts
   export const command = defineCommand({
     meta: { name: 'get-thing', description: '...' },
     args: { id: { type: 'positional', required: true, description: '...' } },
     run: async ({ args }) => {
       console.log(JSON.stringify(await getThing(args.id), null, 2))
     }
   })
   ```

3. Register it in `src/cli/index.ts` — one import, one `subCommands` entry.
4. Write `src/operations/<name>/index.test.ts` — stub the server with
   `stubGithubServer`, assert composition and error shaping.
5. If a return type is shared by a second operation, lift it into `src/types/`.

`getUserProfile` is the worked example — copy its shape.

## Add a new service

A **service** wraps a second external API. Copy `src/services/github/` and
strip it back, or build the pieces:

```
src/services/<name>/
├── index.ts            barrel — the public surface
├── core/
│   ├── types/          Session, SessionConfig, <Name>Error, <Name>HttpError
│   ├── client/         request() — the only fetch caller; not exported
│   ├── session/        createSession / closeSession / withSession
│   └── schemas/        shared, multi-action schema helpers
├── actions/            one directory per endpoint
└── testing/            setup / session / stubs / fixtures / assertions
```

Build order:

1. **`core/types`** — the `Session` shape and two error classes.
2. **`core/client`** — `request()`: build the URL, set headers and auth, call
   `fetch`, throw `<Name>HttpError` on a non-2xx response, return `unknown`.
3. **`core/session`** — `createSession` (env → `Session`), `closeSession`,
   `withSession`. Put any token-exchange handshake in `createSession`.
4. **`core/schemas`** — add a helper here only once two actions share a shape.
5. **`testing/`** — copy `github/testing/` and rename the service-specific
   helpers (`setup<Name>Test`, `stub<Name>Request`).
6. **`actions/`** — scaffold each one.
7. **`index.ts`** — export the actions, the session functions, and the public
   types. Do **not** export `request()`.

Keep services independent: a service never imports another service or an
operation.

## Plan bigger changes first

For anything beyond a single action or operation, write a spec before coding —
see [../specs/README.md](../specs/README.md).
