/**
 * Auth + connection data the typed action functions need to make a GitHub REST
 * call. Produced by `createSession`; passed as the first argument to every
 * action.
 *
 * `token` is optional — GitHub's REST API serves unauthenticated requests at a
 * lower rate limit, so the template runs with no secrets. Supplying a token
 * (`GITHUB_TOKEN`) raises the limit and unlocks authenticated-only endpoints.
 */
export interface Session {
  host: string
  token?: string
}

/**
 * Inputs for opening a session. Both fields are optional: `createSession`
 * fills them from `GITHUB_*` env vars (`host` falls back to the public API
 * root). Pass an explicit `SessionConfig` to override — e.g. a GitHub
 * Enterprise host, or a scoped token for a multi-tenant flow.
 */
export interface SessionConfig {
  host?: string
  token?: string
}

/**
 * A domain-level failure from the GitHub service: no resource found, a
 * response that fails schema validation, a misconfigured session. Operations
 * catch `GithubError` to surface a clean message. The `kind` discriminant
 * lets callers tell it apart from `GithubHttpError` without `instanceof`.
 */
export class GithubError extends Error {
  readonly kind = 'github-error' as const
  constructor(message: string) {
    super(message)
    this.name = 'GithubError'
  }
}

/**
 * A non-2xx HTTP response from the GitHub API. Carries the status code so
 * callers can branch on it — e.g. an operation turning a 404 into a friendlier
 * `GithubError`.
 */
export class GithubHttpError extends Error {
  readonly kind = 'github-http-error' as const
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'GithubHttpError'
    this.status = status
  }
}
