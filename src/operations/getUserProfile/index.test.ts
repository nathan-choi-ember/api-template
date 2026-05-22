import assert from 'node:assert/strict'
import { describe, mock, test } from 'node:test'
import { runCommand } from 'citty'
import { z } from 'zod'
import {
  expectGithubError,
  loadActionFixture,
  setupGithubTest,
  stubGithubServer
} from '@/services/github/testing'
import { command, getUserProfile } from './index'

const userFx = loadActionFixture('GetUser')
const repoFx = loadActionFixture('SearchRepositories')

describe('operation: getUserProfile', () => {
  setupGithubTest({ env: {} })

  test('composes GetUser + SearchRepositories into a UserProfile', async () => {
    stubGithubServer({
      '/users/': () => userFx.octocat,
      '/search/repositories': () => repoFx.results
    })
    const profile = await getUserProfile('octocat')
    assert.equal(profile.user.login, 'octocat')
    assert.equal(profile.topRepositories.length, 2)
    assert.equal(profile.topRepositories[0]?.full_name, 'octocat/Spoon-Knife')
  })

  test('sends a star-sorted repository search scoped to the user', async () => {
    const stub = stubGithubServer({
      '/users/': () => userFx.octocat,
      '/search/repositories': () => repoFx.results
    })
    await getUserProfile('octocat')
    const search = stub.calls.find((c) => c.url.includes('/search/repositories'))
    assert.ok(search)
    const url = new URL(search.url)
    assert.equal(url.searchParams.get('q'), 'user:octocat')
    assert.equal(url.searchParams.get('sort'), 'stars')
    assert.equal(url.searchParams.get('per_page'), '5')
  })

  test('throws a friendly GithubError when the user does not exist', async () => {
    stubGithubServer({
      '/users/': () => new Response('{"message":"Not Found"}', { status: 404 })
    })
    await expectGithubError(() => getUserProfile('ghost-xyz'), 'No GitHub user named "ghost-xyz"')
  })

  test('lets a non-404 transport error surface unchanged', async () => {
    stubGithubServer({
      '/users/': () => new Response('{"message":"boom"}', { status: 500 })
    })
    await assert.rejects(() => getUserProfile('octocat'), /HTTP 500/)
  })

  test('lets a response-validation error surface unchanged', async () => {
    stubGithubServer({ '/users/': () => ({ login: 'x' }) })
    await assert.rejects(() => getUserProfile('x'), z.ZodError)
  })

  test('the citty command runs the operation end to end', async () => {
    stubGithubServer({
      '/users/': () => userFx.octocat,
      '/search/repositories': () => repoFx.results
    })
    const logs: string[] = []
    mock.method(console, 'log', (msg: unknown) => {
      logs.push(String(msg))
    })
    await runCommand(command, { rawArgs: ['octocat'] })
    assert.match(logs.join('\n'), /"login": "octocat"/)
  })
})
