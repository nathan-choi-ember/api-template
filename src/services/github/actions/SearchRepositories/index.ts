import { request } from '@/services/github/core/client'
import { searchResult } from '@/services/github/core/schemas'
import type { Session } from '@/services/github/core/types'
import { type Repository, repository } from './schema'

/** Sort key for `SearchRepositories` — GitHub's `sort` query parameter. */
export type RepositorySort = 'stars' | 'forks' | 'help-wanted-issues' | 'updated'

export interface SearchRepositoriesParams {
  /** GitHub search query, e.g. `user:octocat` or `topic:cli language:ts`. */
  query: string
  /** Sort key. Omit to let GitHub rank by best match. */
  sort?: RepositorySort
  /** Page size, 1–100. Omit for GitHub's default of 30. */
  perPage?: number
}

/**
 * Search public repositories.
 *
 * `GET /search/repositories` —
 * https://docs.github.com/rest/search/search#search-repositories
 *
 * Returns the matched repositories (the search envelope's `items`), each
 * decoded through the curated `repository` schema.
 */
export async function SearchRepositories(
  session: Session,
  params: SearchRepositoriesParams
): Promise<Repository[]> {
  const raw = await request(session, {
    method: 'GET',
    path: '/search/repositories',
    query: { q: params.query, sort: params.sort, per_page: params.perPage }
  })
  return searchResult(repository).parse(raw).items
}
