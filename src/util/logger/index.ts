import { type ConsolaInstance, consola, type LogLevel } from 'consola'

// consola.withTag(tag) returns a *new* Consola instance whose `level` is
// snapshotted from the parent at creation time — it does not reactively
// follow `consola.level`. We track every tagged logger we hand out so
// `setLogLevel` can propagate level changes to all of them; otherwise
// loggers created at module-init (before `loadEnv` runs) would be stuck
// at the default level even after a `.env.development` `CONSOLA_LEVEL=4`
// kicks in.
const taggedLoggers = new Set<ConsolaInstance>()

export function createLogger(tag: string) {
  const logger = consola.withTag(tag)
  taggedLoggers.add(logger)
  return logger
}

export type Logger = ReturnType<typeof createLogger>

/** Set the global consola level *and* propagate it to every tagged logger. */
export function setLogLevel(level: LogLevel): void {
  consola.level = level
  for (const logger of taggedLoggers) {
    logger.level = level
  }
}
