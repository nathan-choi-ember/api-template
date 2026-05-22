import { z } from 'zod'

/**
 * The public GitHub user object returned by `GET /users/{username}`.
 * Source of truth: https://docs.github.com/rest/users/users#get-a-user
 *
 * This schema is `.strict()` and models every field: the user object is small
 * and stable, so failing loudly on an unexpected key is the right trade.
 * (Contrast `SearchRepositories`' schema, which models a curated subset of
 * GitHub's ~85-field repository object.)
 *
 * `name`, `company`, `location`, `email`, `hireable`, `bio` and
 * `twitter_username` are `.nullable()` — GitHub returns `null` when a user has
 * not filled them in.
 */
export const user = z
  .object({
    login: z.string(),
    id: z.number(),
    node_id: z.string(),
    avatar_url: z.string(),
    gravatar_id: z.string(),
    url: z.string(),
    html_url: z.string(),
    followers_url: z.string(),
    following_url: z.string(),
    gists_url: z.string(),
    starred_url: z.string(),
    subscriptions_url: z.string(),
    organizations_url: z.string(),
    repos_url: z.string(),
    events_url: z.string(),
    received_events_url: z.string(),
    type: z.string(),
    user_view_type: z.string(),
    site_admin: z.boolean(),
    name: z.string().nullable(),
    company: z.string().nullable(),
    blog: z.string(),
    location: z.string().nullable(),
    email: z.string().nullable(),
    hireable: z.boolean().nullable(),
    bio: z.string().nullable(),
    twitter_username: z.string().nullable(),
    public_repos: z.number(),
    public_gists: z.number(),
    followers: z.number(),
    following: z.number(),
    created_at: z.string(),
    updated_at: z.string()
  })
  .strict()

export type User = z.output<typeof user>
