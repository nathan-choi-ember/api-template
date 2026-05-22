import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { z } from 'zod'
import { searchResult } from './index'

const item = z.object({ name: z.string() }).strict()

describe('core/schemas: searchResult', () => {
  test('decodes a well-formed search envelope', () => {
    const parsed = searchResult(item).parse({
      total_count: 2,
      incomplete_results: false,
      items: [{ name: 'a' }, { name: 'b' }]
    })
    assert.equal(parsed.total_count, 2)
    assert.equal(parsed.incomplete_results, false)
    assert.deepEqual(parsed.items, [{ name: 'a' }, { name: 'b' }])
  })

  test('accepts an empty result set', () => {
    const parsed = searchResult(item).parse({
      total_count: 0,
      incomplete_results: false,
      items: []
    })
    assert.deepEqual(parsed.items, [])
  })

  test('rejects an unexpected top-level key (the envelope is strict)', () => {
    assert.throws(
      () =>
        searchResult(item).parse({
          total_count: 1,
          incomplete_results: false,
          items: [{ name: 'a' }],
          surprise: true
        }),
      z.ZodError
    )
  })

  test('rejects an envelope whose items drift from the row schema', () => {
    assert.throws(
      () =>
        searchResult(item).parse({
          total_count: 1,
          incomplete_results: false,
          items: [{ name: 123 }]
        }),
      z.ZodError
    )
  })

  test('rejects a non-numeric total_count', () => {
    assert.throws(
      () => searchResult(item).parse({ total_count: 'lots', incomplete_results: false, items: [] }),
      z.ZodError
    )
  })
})
