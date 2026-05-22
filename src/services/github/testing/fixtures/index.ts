import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** A fixture file: a scenario map of named wire payloads. */
export type FixtureSet = Record<string, unknown>

/**
 * Load an action's captured fixtures from
 * `src/services/github/actions/<name>/__fixtures__/<name>.json`. The path is
 * resolved here, so callers pass only the action name.
 */
export function loadActionFixture(name: string): FixtureSet {
  const url = new URL(`../../actions/${name}/__fixtures__/${name}.json`, import.meta.url)
  return JSON.parse(readFileSync(fileURLToPath(url), 'utf8')) as FixtureSet
}
