import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { GithubError, GithubHttpError } from '@/services/github/core/types'
import {
  expectGithubError,
  loadActionFixture,
  makeFakeSession,
  setupGithubTest,
  stubGithubRequest,
  stubGithubServer
} from './index'

describe('testing helpers', () => {
  describe('makeFakeSession', () => {
    test('returns a default session and applies overrides', () => {
      assert.equal(makeFakeSession().host, 'https://api.github.test')
      assert.equal(makeFakeSession({ token: undefined }).token, undefined)
    })
  })

  describe('loadActionFixture', () => {
    test('loads a captured fixture by action name', () => {
      const fx = loadActionFixture('GetUser')
      assert.ok(fx.octocat)
    })
  })

  describe('expectGithubError', () => {
    test('returns the error when the call rejects with a GithubError', async () => {
      const err = await expectGithubError(() => Promise.reject(new GithubError('nope')))
      assert.equal(err.message, 'nope')
    })

    test('matches the message when given a substring', async () => {
      const err = await expectGithubError(
        () => Promise.reject(new GithubError('user not found')),
        'not found'
      )
      assert.ok(err)
    })

    test('fails when the call resolves instead of rejecting', async () => {
      await assert.rejects(() => expectGithubError(() => Promise.resolve('ok')))
    })

    test('fails when the call rejects with the wrong error type', async () => {
      await assert.rejects(() =>
        expectGithubError(() => Promise.reject(new GithubHttpError('http', 500)))
      )
    })

    test('fails when the message does not contain the expected text', async () => {
      await assert.rejects(() =>
        expectGithubError(() => Promise.reject(new GithubError('actual')), 'expected')
      )
    })
  })

  describe('stub helpers', () => {
    setupGithubTest()

    test('getLastRequest throws before any request is made', () => {
      const stub = stubGithubRequest({})
      assert.throws(() => stub.getLastRequest(), /no request was made/)
    })

    test('stubGithubServer throws for an unrouted path', async () => {
      stubGithubServer({ '/users/': () => ({}) })
      await assert.rejects(() => fetch('https://api.github.test/repos/x'), /no route/)
    })
  })
})
