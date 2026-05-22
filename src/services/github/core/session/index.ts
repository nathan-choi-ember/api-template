import type { Session, SessionConfig } from '@/services/github/core/types'
import { createLogger } from '@/util/logger'

const DEFAULT_HOST = 'https://api.github.com'

const logger = createLogger('github:session')

/**
 * Build a GitHub session: connection data merged from `GITHUB_*` env vars and
 * the optional `config` overrides, returned as the plain `Session` record that
 * every typed action takes as its first argument.
 *
 * GitHub's REST API is stateless — there is no token-exchange handshake — so
 * this makes no network call; it just assembles connection data. An API that
 * *does* need a login or token exchange would perform it here (see the
 * "session lifecycle" note in `docs/architecture.md`).
 *
 * `config` is optional — omit it for the env-driven default. Pass an explicit
 * `SessionConfig` to override (e.g. a GitHub Enterprise host, a scoped token).
 *
 * Pair with `closeSession`, or use `withSession(fn)` to bracket the lifecycle.
 */
export async function createSession(config?: SessionConfig): Promise<Session> {
  const fromEnv = sessionConfigFromEnv()
  const session: Session = {
    host: config?.host ?? fromEnv.host ?? DEFAULT_HOST,
    token: config?.token ?? fromEnv.token
  }
  logger.debug(`Session ready for ${session.host}`, { authenticated: Boolean(session.token) })
  return session
}

/**
 * Release resources held by the session. GitHub's REST API is stateless and
 * holds none, so this is a no-op — it exists as the deliberate teardown seam.
 * An API that issues a revocable token would retire it here. `withSession`
 * always calls it.
 */
export async function closeSession(_session: Session): Promise<void> {
  // Nothing to release — see the doc comment above.
}

/**
 * Open a session (config from `GITHUB_*` env vars), run `fn` with it, and
 * close it on the way out — even when `fn` throws. The conventional way an
 * operation talks to the GitHub service.
 *
 * For an explicit-config flow, call `createSession(config)` + `closeSession`
 * directly inside a `try`/`finally`.
 */
export async function withSession<T>(fn: (session: Session) => Promise<T>): Promise<T> {
  const session = await createSession()
  try {
    return await fn(session)
  } finally {
    await closeSession(session)
  }
}

/**
 * Read a `SessionConfig` from `GITHUB_*` env vars. Both are optional:
 * `GITHUB_API_URL` overrides the API root (for GitHub Enterprise);
 * `GITHUB_TOKEN` raises the rate limit and unlocks authenticated endpoints.
 *
 * `loadEnv()` from `@/util/env` should run once at the CLI entry before this.
 */
function sessionConfigFromEnv(): SessionConfig {
  return {
    host: process.env.GITHUB_API_URL || undefined,
    token: process.env.GITHUB_TOKEN || undefined
  }
}
