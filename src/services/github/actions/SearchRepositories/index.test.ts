import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { z } from 'zod'
import {
  loadActionFixture,
  makeFakeSession,
  setupGithubTest,
  stubGithubRequest
} from '@/services/github/testing'
import { SearchRepositories } from './index'

const session = makeFakeSession()
const fx = loadActionFixture('SearchRepositories')

describe('action: SearchRepositories', () => {
  setupGithubTest()

  test('maps params onto the q, sort and per_page query parameters', async () => {
    const stub = stubGithubRequest(fx.results)
    await SearchRepositories(session, { query: 'user:octocat', sort: 'stars', perPage: 2 })
    const url = new URL(stub.getLastRequest().url)
    assert.equal(url.pathname, '/search/repositories')
    assert.equal(url.searchParams.get('q'), 'user:octocat')
    assert.equal(url.searchParams.get('sort'), 'stars')
    assert.equal(url.searchParams.get('per_page'), '2')
  })

  test('omits optional query parameters when not supplied', async () => {
    const stub = stubGithubRequest(fx.results)
    await SearchRepositories(session, { query: 'topic:cli' })
    const url = new URL(stub.getLastRequest().url)
    assert.equal(url.searchParams.get('q'), 'topic:cli')
    assert.equal(url.searchParams.has('sort'), false)
    assert.equal(url.searchParams.has('per_page'), false)
  })

  test('decodes the search items and strips fields outside the curated schema', async () => {
    stubGithubRequest(fx.results)
    const repos = await SearchRepositories(session, { query: 'user:octocat' })
    assert.equal(repos.length, 2)
    const first = repos[0]
    assert.ok(first)
    assert.equal(first.full_name, 'octocat/Spoon-Knife')
    assert.equal(first.language, 'HTML')
    assert.equal(repos[1]?.language, null)
    // `owner` and the *_url fields are outside the curated schema — stripped.
    assert.equal('owner' in first, false)
    assert.equal('forks_url' in first, false)
  })

  test('returns an empty array when nothing matches', async () => {
    stubGithubRequest(fx.empty)
    const repos = await SearchRepositories(session, { query: 'user:nobody-xyz' })
    assert.deepEqual(repos, [])
  })

  test('rejects a search item that drifts from the repository schema', async () => {
    stubGithubRequest({ total_count: 1, incomplete_results: false, items: [{ id: 1 }] })
    await assert.rejects(() => SearchRepositories(session, { query: 'x' }), z.ZodError)
  })
})
