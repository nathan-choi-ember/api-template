import { defineCommand } from 'citty'
import {
  GetUser,
  GithubError,
  GithubHttpError,
  type Repository,
  SearchRepositories,
  type User,
  withSession
} from '@/services/github'

/**
 * A GitHub user plus the repositories they own that have the most stars — the
 * domain shape this operation composes from two service actions.
 */
export interface UserProfile {
  user: User
  topRepositories: Repository[]
}

/** How many repositories `getUserProfile` includes in `topRepositories`. */
const TOP_REPOSITORY_COUNT = 5

/**
 * Look up a GitHub user and their most-starred repositories.
 *
 * Opens its own GitHub session (config from `GITHUB_*` env vars) and closes it
 * on return — no session/config plumbing for the caller. Throws `GithubError`
 * when the user does not exist; other failures surface as `GithubHttpError`
 * (transport) or `ZodError` (response drift).
 */
export async function getUserProfile(username: string): Promise<UserProfile> {
  return withSession(async (session) => {
    let user: User
    try {
      user = await GetUser(session, username)
    } catch (err) {
      if (err instanceof GithubHttpError && err.status === 404) {
        throw new GithubError(`No GitHub user named "${username}"`)
      }
      throw err
    }

    const topRepositories = await SearchRepositories(session, {
      query: `user:${username}`,
      sort: 'stars',
      perPage: TOP_REPOSITORY_COUNT
    })

    return { user, topRepositories }
  })
}

/**
 * CLI command definition. Registered by `src/cli/index.ts` as a citty
 * sub-command; reachable via `npm run dev get-user-profile <username>`.
 */
export const command = defineCommand({
  meta: {
    name: 'get-user-profile',
    description: 'Fetch a GitHub user and their most-starred repositories'
  },
  args: {
    username: {
      type: 'positional',
      required: true,
      description: 'GitHub username (e.g. octocat)'
    }
  },
  run: async ({ args }) => {
    const profile = await getUserProfile(args.username)
    console.log(JSON.stringify(profile, null, 2))
  }
})
