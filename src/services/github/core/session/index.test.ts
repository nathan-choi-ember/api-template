import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { setupGithubTest } from '@/services/github/testing'
import { createSession, withSession } from './index'

describe('core/session', () => {
  setupGithubTest({ env: {} })

  describe('createSession', () => {
    test('uses GITHUB_API_URL + GITHUB_TOKEN from the environment', async () => {
      process.env.GITHUB_API_URL = 'https://github.example.com/api'
      process.env.GITHUB_TOKEN = 'env-token'
      const session = await createSession()
      assert.equal(session.host, 'https://github.example.com/api')
      assert.equal(session.token, 'env-token')
    })

    test('falls back to the public API host when GITHUB_API_URL is unset', async () => {
      delete process.env.GITHUB_API_URL
      delete process.env.GITHUB_TOKEN
      const session = await createSession()
      assert.equal(session.host, 'https://api.github.com')
      assert.equal(session.token, undefined)
    })

    test('explicit config overrides the environment', async () => {
      process.env.GITHUB_API_URL = 'https://env.example.com'
      process.env.GITHUB_TOKEN = 'env-token'
      const session = await createSession({ host: 'https://override.example.com', token: 'cfg' })
      assert.equal(session.host, 'https://override.example.com')
      assert.equal(session.token, 'cfg')
    })
  })

  describe('withSession', () => {
    test('runs the callback with a session and returns its result', async () => {
      const result = await withSession(async (session) => {
        assert.ok(session.host)
        return 42
      })
      assert.equal(result, 42)
    })

    test('propagates the error when the callback throws', async () => {
      await assert.rejects(
        () =>
          withSession(async () => {
            throw new Error('boom')
          }),
        /boom/
      )
    })
  })
})
