/**
 * Scaffold a new typed action for a service.
 *
 *   npm run scaffold:action <service> <ActionName>
 *   npm run scaffold:action github GetRepository
 *
 * Creates `src/services/<service>/actions/<ActionName>/` with stub `index.ts`,
 * `schema.ts`, `index.test.ts` and `__fixtures__/<ActionName>.json`, then
 * prints the follow-up steps.
 *
 * This is the template's one example of a `dev-utils` script: standalone
 * tooling, run directly with `tsx`, no CLI framework. Put one-off generators,
 * data migrations and doc builders here.
 */

import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

async function main(): Promise<void> {
  const [service, action] = process.argv.slice(2)

  if (!service || !action) {
    console.error('Usage: npm run scaffold:action <service> <ActionName>')
    console.error('Example: npm run scaffold:action github GetRepository')
    process.exit(1)
  }

  if (!/^[A-Z][A-Za-z0-9]*$/.test(action)) {
    console.error(`Invalid action name "${action}" — use PascalCase, e.g. GetRepository.`)
    process.exit(1)
  }

  const Service = service.charAt(0).toUpperCase() + service.slice(1)
  const dir = resolve('src/services', service, 'actions', action)

  if (!existsSync(resolve('src/services', service))) {
    console.error(`No service at src/services/${service} — create the service directory first.`)
    process.exit(1)
  }
  if (existsSync(dir)) {
    console.error(`Refusing to overwrite — ${dir} already exists.`)
    process.exit(1)
  }

  const schemaTs = `import { z } from 'zod'

// TODO: model the response this action returns. The template ships two schema
// styles — GetUser (strict + exhaustive) and SearchRepositories (curated
// subset); see docs/architecture.md. Rename responseSchema / ${action}Response
// to your domain entity once you know the shape.
export const responseSchema = z.object({
  id: z.number()
})

export type ${action}Response = z.output<typeof responseSchema>
`

  const indexTs = `import { request } from '@/services/${service}/core/client'
import type { Session } from '@/services/${service}/core/types'
import { type ${action}Response, responseSchema } from './schema'

/**
 * TODO: describe what ${action} does, and link the upstream endpoint docs.
 */
export async function ${action}(session: Session): Promise<${action}Response> {
  const raw = await request(session, {
    method: 'GET',
    path: '/TODO'
  })
  return responseSchema.parse(raw)
}
`

  const testTs = `import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  loadActionFixture,
  makeFakeSession,
  setup${Service}Test,
  stub${Service}Request
} from '@/services/${service}/testing'
import { ${action} } from './index'

const session = makeFakeSession()
const fx = loadActionFixture('${action}')

describe('action: ${action}', () => {
  setup${Service}Test()

  test('TODO: maps params to the request and decodes the response', async () => {
    const stub = stub${Service}Request(fx.example)
    await ${action}(session)
    assert.equal(stub.getLastRequest().method, 'GET')
  })
})
`

  const fixtureJson = `${JSON.stringify(
    { _note: `TODO: replace with a real captured response for ${action}.`, example: { id: 1 } },
    null,
    2
  )}\n`

  await mkdir(resolve(dir, '__fixtures__'), { recursive: true })
  await writeFile(resolve(dir, 'schema.ts'), schemaTs)
  await writeFile(resolve(dir, 'index.ts'), indexTs)
  await writeFile(resolve(dir, 'index.test.ts'), testTs)
  await writeFile(resolve(dir, '__fixtures__', `${action}.json`), fixtureJson)

  console.log(`Scaffolded src/services/${service}/actions/${action}/`)
  console.log('Next:')
  console.log('  1. Set the HTTP method + path in index.ts')
  console.log('  2. Model the response in schema.ts')
  console.log(`  3. Capture a real fixture into __fixtures__/${action}.json`)
  console.log('  4. Flesh out index.test.ts')
  console.log(`  5. Export ${action} from src/services/${service}/index.ts`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
