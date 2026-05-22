import { request } from '@/services/github/core/client'
import type { Session } from '@/services/github/core/types'
import { type User, user } from './schema'

/**
 * Fetch a single GitHub user's public profile by username.
 *
 * `GET /users/{username}` — https://docs.github.com/rest/users/users#get-a-user
 *
 * Throws `GithubHttpError` (status 404) when no such user exists. See
 * `getUserProfile` for an operation that turns that into a friendly message.
 */
export async function GetUser(session: Session, username: string): Promise<User> {
  const raw = await request(session, {
    method: 'GET',
    path: `/users/${encodeURIComponent(username)}`
  })
  return user.parse(raw)
}
