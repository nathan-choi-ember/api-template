import { z } from 'zod'

/**
 * One repository from `GET /search/repositories`.
 * Source of truth: https://docs.github.com/rest/search/search#search-repositories
 *
 * GitHub's repository object carries ~85 fields — most of them URL templates
 * (`*_url`) you will never read. This schema deliberately models only the
 * curated subset this template consumes; a plain `z.object()` (no `.strict()`)
 * *strips* the unmodeled keys rather than failing on them.
 *
 * That is the pragmatic counterpart to `GetUser`'s exhaustive `.strict()`
 * schema: small, stable payload → strict + exhaustive; large, sprawling
 * payload → model what you use. Choose per action, deliberately.
 */
export const repository = z.object({
  id: z.number(),
  node_id: z.string(),
  name: z.string(),
  full_name: z.string(),
  private: z.boolean(),
  html_url: z.string(),
  description: z.string().nullable(),
  fork: z.boolean(),
  homepage: z.string().nullable(),
  size: z.number(),
  stargazers_count: z.number(),
  watchers_count: z.number(),
  forks_count: z.number(),
  open_issues_count: z.number(),
  language: z.string().nullable(),
  topics: z.array(z.string()),
  visibility: z.string(),
  archived: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  pushed_at: z.string(),
  default_branch: z.string()
})

export type Repository = z.output<typeof repository>
