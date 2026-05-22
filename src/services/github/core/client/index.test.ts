import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { GithubHttpError } from '@/services/github/core/types'
import { makeFakeSession, setupGithubTest, stubGithubRequest } from '@/services/github/testing'
import { request } from './index'

const session = makeFakeSession({ token: 'tok-123' })

describe('core/client: request', () => {
  setupGithubTest()

  test('builds the URL from host + path and appends only defined query values', async () => {
    const stub = stubGithubRequest({ ok: true })
    await request(session, {
      method: 'GET',
      path: '/search/repositories',
      query: { q: 'cli', sort: 'stars', per_page: undefined }
    })
    const url = new URL(stub.getLastRequest().url)
    assert.equal(url.origin + url.pathname, 'https://api.github.test/search/repositories')
    assert.equal(url.searchParams.get('q'), 'cli')
    assert.equal(url.searchParams.get('sort'), 'stars')
    assert.equal(url.searchParams.has('per_page'), false)
  })

  test('sends the GitHub headers, with Authorization when the session has a token', async () => {
    const stub = stubGithubRequest({})
    await request(session, { method: 'GET', path: '/users/octocat' })
    const { headers, method } = stub.getLastRequest()
    assert.equal(method, 'GET')
    assert.equal(headers.accept, 'application/vnd.github+json')
    assert.equal(headers['user-agent'], 'api-template')
    assert.equal(headers.authorization, 'Bearer tok-123')
  })

  test('omits Authorization when the session has no token', async () => {
    const stub = stubGithubRequest({})
    await request(makeFakeSession({ token: undefined }), { method: 'GET', path: '/users/octocat' })
    assert.equal(stub.getLastRequest().headers.authorization, undefined)
  })

  test('serializes a JSON body for POST and returns the parsed response', async () => {
    const stub = stubGithubRequest({ created: true })
    const result = await request(session, {
      method: 'POST',
      path: '/markdown',
      body: { text: 'hi' }
    })
    const call = stub.getLastRequest()
    assert.equal(call.method, 'POST')
    assert.equal(call.headers['content-type'], 'application/json')
    assert.deepEqual(call.body, { text: 'hi' })
    assert.deepEqual(result, { created: true })
  })

  test('throws GithubHttpError carrying the status on a non-2xx response', async () => {
    stubGithubRequest({ message: 'Not Found' }, { status: 404 })
    await assert.rejects(
      () => request(session, { method: 'GET', path: '/users/ghost' }),
      (err: unknown) => {
        assert.ok(err instanceof GithubHttpError)
        assert.equal(err.status, 404)
        return true
      }
    )
  })
})
