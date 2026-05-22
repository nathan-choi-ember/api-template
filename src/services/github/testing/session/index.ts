import type { Session } from '@/services/github/core/types'

const DEFAULT_SESSION: Session = {
  host: 'https://api.github.test',
  token: 'test-token'
}

/**
 * A fake `Session` for action tests — plain test data, not a real session.
 * Pass `overrides` to vary a field (e.g. `{ token: undefined }` for the
 * unauthenticated path).
 */
export function makeFakeSession(overrides?: Partial<Session>): Session {
  return { ...DEFAULT_SESSION, ...overrides }
}
