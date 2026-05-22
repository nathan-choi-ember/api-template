import { GithubHttpError, type Session } from '@/services/github/core/types'

/** Identifies this client to GitHub. The API rejects requests with no `User-Agent`. */
const USER_AGENT = 'api-template'

/** REST API version pin — https://docs.github.com/rest/about-the-rest-api/api-versions */
const API_VERSION = '2022-11-28'

export interface RequestOptions {
  method: 'GET' | 'POST'
  /** Path under the API root, with a leading slash — e.g. `/users/octocat`. */
  path: string
  /** Query-string values. `undefined` entries are dropped. */
  query?: Record<string, string | number | undefined>
  /** JSON request body, for `POST` calls. */
  body?: unknown
}

/**
 * Low-level GitHub REST call. Builds the URL from the session + path + query,
 * sets the headers GitHub requires, sends the request, and returns the parsed
 * JSON body.
 *
 * Returns `unknown` on purpose: validation and typing belong to the per-action
 * schemas, so callers must hand the result to their action's `schema.parse()`.
 *
 * Internal to the service — deliberately not re-exported from
 * `services/github/index.ts`. Operations reach GitHub only through the typed
 * action functions under `services/github/actions/`.
 */
export async function request(session: Session, opts: RequestOptions): Promise<unknown> {
  const url = new URL(`${session.host}${opts.path}`)
  for (const [key, value] of Object.entries(opts.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }

  const headers: Record<string, string> = {
    accept: 'application/vnd.github+json',
    'x-github-api-version': API_VERSION,
    'user-agent': USER_AGENT
  }
  if (session.token) headers.authorization = `Bearer ${session.token}`
  if (opts.body !== undefined) headers['content-type'] = 'application/json'

  const res = await fetch(url, {
    method: opts.method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
  })
  if (!res.ok) {
    throw new GithubHttpError(
      `GitHub ${opts.method} ${opts.path} returned HTTP ${res.status}`,
      res.status
    )
  }
  return res.json()
}
