import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { LogLevel } from 'consola'
import dotenv from 'dotenv'
import { setLogLevel } from '@/util/logger'

/**
 * Load env vars in priority order, both relative to `process.cwd()`:
 *
 *   1. `.env.development` — developer's local config (gitignored, may hold
 *      secrets, customer-specific values, etc.)
 *   2. `.env` — fallback for any var not already set by step 1.
 *
 * dotenv's default behavior (no `override` flag) means the first file wins
 * per-var, so `.env` only fills in gaps. Call once at process startup,
 * before any code reads `process.env`.
 *
 * Don't call from unit tests — tests set `process.env` directly in
 * `beforeEach` and shouldn't be coupled to on-disk config.
 */
export function loadEnv(): void {
  const cwd = process.cwd()
  for (const filename of ['.env.development', '.env']) {
    const path = join(cwd, filename)
    if (existsSync(path)) {
      dotenv.config({ path })
    }
  }

  setLogLevel(Number(process.env.CONSOLA_LEVEL) as LogLevel)
}
