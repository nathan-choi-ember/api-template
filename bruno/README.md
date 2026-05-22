# Bruno collection

[Bruno](https://www.usebruno.com/) collection for manually exercising the
example GitHub service. Plain `.bru` files committed to the repo; secrets stay
out of git.

## Layout

```
bruno/
├── bruno.json
├── collection.bru        # collection-wide headers + docs
├── environments/
│   └── github.bru        # API host (committed; no secrets)
└── requests/
    ├── _request.bru      # blank template — copy for a new request
    ├── GetUser.bru
    └── SearchRepositories.bru
```

## First run

1. Open the `bruno/` folder in Bruno (File → Open Collection).
2. Select the `github` environment.
3. Run `requests/GetUser` — GitHub answers unauthenticated requests
   (rate-limited to 60/hour).
4. Optional: to raise the limit, click the env name, set the `token` secret var
   to a GitHub PAT, then add an `Authorization: Bearer {{token}}` header.

## Conventions

- **One environment per API host.** `github.bru` is committed with the public
  host and no secrets. For a private/Enterprise host, copy it to a `*.local.bru`
  (gitignored).
- **Secrets stay local.** `vars:secret` values are referenced by name in the
  committed env file; Bruno stores the values outside it. Safe to commit.
- **Save a request only once it is worth re-running.** For a one-off, copy
  `_request.bru` and edit it in place.
- Each saved request mirrors a typed action under
  `src/services/github/actions/` — keep the two in sync.
