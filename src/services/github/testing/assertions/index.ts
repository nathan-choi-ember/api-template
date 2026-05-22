import assert from 'node:assert/strict'
import { GithubError } from '@/services/github/core/types'

/**
 * Assert that `fn` rejects with a `GithubError` whose message contains
 * `messageIncludes` (when given), and return the error for further assertions.
 */
export async function expectGithubError(
  fn: () => Promise<unknown>,
  messageIncludes?: string
): Promise<GithubError> {
  try {
    await fn()
  } catch (err) {
    assert.ok(
      err instanceof GithubError,
      `expectGithubError: expected a GithubError, got ${err instanceof Error ? err.name : typeof err}`
    )
    if (messageIncludes !== undefined) {
      assert.ok(
        err.message.includes(messageIncludes),
        `expectGithubError: ${JSON.stringify(err.message)} does not include "${messageIncludes}"`
      )
    }
    return err
  }
  assert.fail('expectGithubError: expected the call to reject, but it resolved')
}
