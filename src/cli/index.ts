import { defineCommand, runMain } from 'citty'
import { command as getUserProfile } from '@/operations/getUserProfile'
import { loadEnv } from '@/util/env'

loadEnv()

/**
 * CLI entry. Sub-commands are citty `defineCommand` objects exported from each
 * `operations/<name>/index.ts`. Register a new operation by importing its
 * `command` and adding it to the map below — no other plumbing needed.
 *
 * Log verbosity: set `CONSOLA_LEVEL=<0-5>` (consola's built-in env var).
 * 4 = debug, 5 = trace, default = 3 (info).
 */
const main = defineCommand({
  meta: {
    name: 'api-template',
    description: 'A layered TypeScript template for external API integrations'
  },
  subCommands: {
    'get-user-profile': getUserProfile
  }
})

runMain(main)
