import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { consola } from 'consola'
import { createLogger, setLogLevel } from './index'

describe('createLogger', () => {
  test('returns a logger with the consola method surface', () => {
    const log = createLogger('logger-test')
    assert.equal(typeof log.info, 'function')
    assert.equal(typeof log.warn, 'function')
    assert.equal(typeof log.error, 'function')
    assert.equal(typeof log.debug, 'function')
    assert.equal(typeof log.success, 'function')
  })
})

describe('setLogLevel', () => {
  test('propagates the level to loggers created via createLogger', () => {
    const original = consola.level
    const log = createLogger('level-test')
    try {
      setLogLevel(0)
      assert.equal(log.level, 0)
    } finally {
      setLogLevel(original)
    }
  })
})
