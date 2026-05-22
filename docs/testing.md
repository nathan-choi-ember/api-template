# Testing

Tests use Node's built-in runner — `node:test` + `node:assert/strict` — run
through `tsx`. No Jest, no Vitest, no extra dependencies.

```bash
npm test                # run every src/**/index.test.ts
npm run test:coverage   # the same, plus the 95% line / 85% branch gate
```

## The core idea: test each layer for what only it can break

Every module has a colocated `index.test.ts`. The discipline that keeps the
suite small and fast is: **a test covers only what is unique to its layer.**
Generic behaviour is tested once, in the layer that owns it, and never again.

| Layer | Its test asserts | It does *not* re-test |
| --- | --- | --- |
| `core/client` | URL building, headers, HTTP-error → `GithubHttpError` | anything action-specific |
| `core/schemas` | the shared schema helpers (`searchResult`) | per-action row shapes |
| `core/session` | env → config, the `withSession` bracket | transport |
| `actions/<Name>` | params → request mapping; response decodes; schema drift fails | generic HTTP errors — `core/client`'s job |
| `operations/<name>` | actions composed in the right order with the right args; errors shaped | the actions themselves (stubbed) |
| `testing/` | the helpers' own edge paths | — |

So an action test does **not** test "what happens on a 500" — `core/client`
already proved that. It tests the one thing only that action defines: how its
parameters map onto the request, and how its schema decodes the response.

## No real network

Tests never hit a real API. `globalThis.fetch` is stubbed. This keeps the suite
fast, deterministic, and runnable offline and in CI.

## The testing helpers (`src/services/<service>/testing/`)

Helpers are binned one concern per directory, and re-exported from the
`testing/index.ts` barrel — tests import only from the barrel:

| Helper | Concern |
| --- | --- |
| `setupGithubTest(opts?)` | per-`describe` setup: restores mocks; optionally seeds `GITHUB_*` env |
| `makeFakeSession(overrides?)` | a fake `Session` for action tests |
| `stubGithubRequest(response, opts?)` | stub `fetch` with one response — for action tests |
| `stubGithubServer(routes)` | stub `fetch` with path-routed responses — for operation tests |
| `loadActionFixture(name)` | load `actions/<name>/__fixtures__/<name>.json` |
| `expectGithubError(fn, msg?)` | assert a call rejects with a `GithubError` |

When you add a service, copy this directory and rename the service-specific
helpers (`setup<Name>Test`, `stub<Name>Request`).

## Fixtures

A fixture is a captured wire payload, stored next to the action that uses it in
`actions/<Name>/__fixtures__/<Name>.json` as a map of named scenarios. Capture
fixtures from **real** responses (the Bruno collection is handy here) —
synthetic fixtures drift from reality. The committed GitHub fixtures are real
captures.

## Writing a test — by layer

An **action test** (`actions/<Name>/index.test.ts`):

```ts
const session = makeFakeSession()
const fx = loadActionFixture('GetUser')

describe('action: GetUser', () => {
  setupGithubTest()

  test('requests GET /users/{username}', async () => {
    const stub = stubGithubRequest(fx.octocat)
    await GetUser(session, 'octocat')
    assert.equal(new URL(stub.getLastRequest().url).pathname, '/users/octocat')
  })
  // + one decode test, + one schema-drift (ZodError) test
})
```

An **operation test** (`operations/<name>/index.test.ts`) stubs the *server*
(multiple endpoints) and asserts composition:

```ts
describe('operation: getUserProfile', () => {
  setupGithubTest({ env: {} })          // operations read GITHUB_* env

  test('composes the two actions', async () => {
    stubGithubServer({
      '/users/': () => userFx.octocat,
      '/search/repositories': () => repoFx.results
    })
    const profile = await getUserProfile('octocat')
    assert.equal(profile.user.login, 'octocat')
  })
})
```

## The coverage gate

`npm run test:coverage` enforces 95% lines / 85% branches (also run in CI).
New code is expected to clear it. If a branch is genuinely hard to reach, that
is usually a hint the branch is not needed — not a reason to lower the gate.

## What is not unit-tested

- **Real network calls** — exercised manually via the Bruno collection.
- **The CLI bootstrap** (`cli/index.ts`) — it only wires citty; an operation's
  `command` is covered by the operation test instead.
- **`dev-utils/` scripts** — one-off tooling.
