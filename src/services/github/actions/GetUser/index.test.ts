import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { z } from 'zod'
import {
  loadActionFixture,
  makeFakeSession,
  setupGithubTest,
  stubGithubRequest
} from '@/services/github/testing'
import { GetUser } from './index'

const session = makeFakeSession()
const fx = loadActionFixture('GetUser')

describe('action: GetUser', () => {
  setupGithubTest()

  test('requests GET /users/{username}', async () => {
    const stub = stubGithubRequest(fx.octocat)
    await GetUser(session, 'octocat')
    const call = stub.getLastRequest()
    assert.equal(call.method, 'GET')
    assert.equal(new URL(call.url).pathname, '/users/octocat')
  })

  test('URL-encodes the username', async () => {
    const stub = stubGithubRequest(fx.octocat)
    await GetUser(session, 'a/b user')
    assert.equal(new URL(stub.getLastRequest().url).pathname, '/users/a%2Fb%20user')
  })

  test('decodes the user payload into typed fields', async () => {
    stubGithubRequest(fx.octocat)
    const user = await GetUser(session, 'octocat')
    assert.equal(user.login, 'octocat')
    assert.equal(user.id, 583231)
    assert.equal(user.name, 'The Octocat')
    assert.equal(user.type, 'User')
    assert.equal(user.site_admin, false)
    assert.equal(user.email, null)
  })

  test('rejects a payload that drifts from the user schema', async () => {
    stubGithubRequest({ ...(fx.octocat as Record<string, unknown>), id: 'not-a-number' })
    await assert.rejects(() => GetUser(session, 'octocat'), z.ZodError)
  })

  test('rejects an unexpected extra key (the user schema is strict)', async () => {
    stubGithubRequest({ ...(fx.octocat as Record<string, unknown>), surprise: true })
    await assert.rejects(() => GetUser(session, 'octocat'), z.ZodError)
  })
})
