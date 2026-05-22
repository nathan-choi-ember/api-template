import { z } from 'zod'

/**
 * Response envelope shared by every GitHub `/search/*` endpoint:
 * `{ total_count, incomplete_results, items }`. Pass the schema for one item;
 * the helper returns a schema for the whole envelope.
 *
 *     searchResult(repository).parse(raw).items   →   Repository[]
 *
 * The envelope is `.strict()` — an unexpected top-level key fails as a
 * `ZodError` so upstream drift surfaces loudly rather than being dropped.
 *
 * Shared, multi-action helpers live here in `core/schemas`. A schema used by
 * exactly one action lives in that action's own `schema.ts`.
 */
export const searchResult = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z
    .object({
      total_count: z.number(),
      incomplete_results: z.boolean(),
      items: z.array(itemSchema)
    })
    .strict()
