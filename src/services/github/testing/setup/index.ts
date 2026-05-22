import { afterEach, beforeEach, mock } from 'node:test'

type EnvVars = Record<string, string | undefined>

// The GITHUB_* env an operation reads (see `sessionConfigFromEnv` in
// core/session). Both vars are optional — `undefined` means "ensure it is
// unset", so a developer's exported value cannot leak into a test.
const DEFAULT_ENV: EnvVars = {
  GITHUB_API_URL: 'https://api.github.test',
  GITHUB_TOKEN: undefined
}

/**
 * Per-`describe` setup. Always restores `node:test` mocks after each test.
 * Pass `env` for an operation test: it populates the `GITHUB_*` vars the
 * operation builds its session from, and restores the real environment after.
 * `{}` is the default set; add keys to override a specific var (set a key to
 * `undefined` to simulate a missing var).
 */
export function setupGithubTest(opts: { env?: EnvVars } = {}): void {
  afterEach(() => {
    mock.restoreAll()
  })

  if (!opts.env) return

  const overrides = opts.env
  const originalEnv = { ...process.env }

  beforeEach(() => {
    for (const [key, value] of Object.entries({ ...DEFAULT_ENV, ...overrides })) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })
  afterEach(() => {
    process.env = { ...originalEnv }
  })
}
