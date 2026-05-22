import { mock } from 'node:test'

/** One captured `fetch` call. */
export interface CapturedCall {
  method: string
  url: string
  /** Request headers, with the lower-cased keys the client sets. */
  headers: Record<string, string>
  /** JSON-parsed request body, or `undefined` for a body-less request. */
  body: unknown
}

/** What the fetch stubs return — the captured calls plus a typed accessor. */
export interface GithubStub {
  /** Every fetch the code under test made, in order. */
  readonly calls: CapturedCall[]
  /** The most recent call. Throws if there were none. */
  getLastRequest(): CapturedCall
}

function parseBody(init: unknown): unknown {
  const body = (init as RequestInit | undefined)?.body
  return body === undefined || body === null ? undefined : JSON.parse(String(body))
}

function jsonResponse(payload: unknown, status: number): Response {
  return new Response(JSON.stringify(payload ?? null), {
    status,
    headers: { 'content-type': 'application/json' }
  })
}

// Shared plumbing: install the `fetch` mock, capture every call, and delegate
// the Response to `handler`. `stubGithubRequest` and `stubGithubServer` differ
// only in that handler.
function installFetchStub(handler: (url: URL) => Response): GithubStub {
  const calls: CapturedCall[] = []

  mock.method(globalThis, 'fetch', async (urlRaw: unknown, init: unknown) => {
    const url = new URL(String(urlRaw))
    const reqInit = init as RequestInit | undefined
    calls.push({
      method: String(reqInit?.method ?? 'GET'),
      url: url.toString(),
      headers: (reqInit?.headers ?? {}) as Record<string, string>,
      body: parseBody(reqInit)
    })
    return handler(url)
  })

  return {
    calls,
    getLastRequest(): CapturedCall {
      const last = calls.at(-1)
      if (!last) throw new Error('GithubStub: no request was made')
      return last
    }
  }
}

/**
 * Stub `globalThis.fetch` to answer every call with `response` as JSON. For
 * action tests, which make exactly one request. `opts.status` defaults to 200
 * — set it non-2xx to exercise `GithubHttpError`.
 */
export function stubGithubRequest(response: unknown, opts: { status?: number } = {}): GithubStub {
  const status = opts.status ?? 200
  return installFetchStub(() => jsonResponse(response, status))
}

/**
 * Stub `globalThis.fetch` for an operation test. `routes` maps a URL path
 * prefix to a handler returning the wire payload (wrapped in a 200) — or a
 * `Response` directly, for the non-2xx paths a test needs. A request whose
 * path matches no route throws, rather than surfacing as an opaque error.
 */
export function stubGithubServer(routes: Record<string, () => unknown>): GithubStub {
  return installFetchStub((url) => {
    for (const [prefix, handler] of Object.entries(routes)) {
      if (url.pathname.startsWith(prefix)) {
        const result = handler()
        return result instanceof Response ? result : jsonResponse(result, 200)
      }
    }
    throw new Error(`stubGithubServer: no route for ${url.pathname}`)
  })
}
