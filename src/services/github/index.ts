// Public surface for the GitHub service. Operations import only from here.
// Note: `request` (core/client) is intentionally not re-exported — the typed
// action functions under `actions/` are the only sanctioned call sites.

export { GetUser } from './actions/GetUser'
export type { User } from './actions/GetUser/schema'
export type { RepositorySort, SearchRepositoriesParams } from './actions/SearchRepositories'
export { SearchRepositories } from './actions/SearchRepositories'
export type { Repository } from './actions/SearchRepositories/schema'
export { closeSession, createSession, withSession } from './core/session'
export type { Session, SessionConfig } from './core/types'
export { GithubError, GithubHttpError } from './core/types'
