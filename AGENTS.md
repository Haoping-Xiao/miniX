# AGENTS.md

## Cursor Cloud specific instructions

`mini-x` is a minimal X/Twitter clone: Next.js 15 (App Router + Route Handlers) + React 19 +
Prisma + SQLite. Layering: `prisma/schema.prisma` → `lib/db.ts` (singleton) → `lib/services/*`
(business logic) → `app/api/**/route.ts` (REST) → client pages under `app/`. Auth is a DB-stored
random bearer token with TTL (`lib/auth.ts`, `AuthService`); the browser keeps it in `localStorage`
(`lib/apiClient.ts`). Scripts live in `package.json` (`dev`, `build`, `lint`, `test`, `db:push`, `db:seed`).

### Database / env
- A local `.env` with `DATABASE_URL="file:./dev.db"` is required for Prisma in dev (path is relative to `prisma/`). Run `npm run db:push` to sync the dev DB schema, then `npm run db:seed` for demo data (4 users, all with password `password`; `alice` follows `bob` + `carol`).
- Tests use an isolated `file:./test.db` (set in `vitest.config.ts`), reset before each run by `tests/global-setup.ts`. It is separate from `dev.db`.

### Gotcha: running tests requires Prisma AI-action consent
`tests/global-setup.ts` runs `prisma db push --force-reset` on the throwaway `test.db`. Prisma 6.19+
blocks destructive ops when invoked by an AI agent unless the env var
`PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION` is set. `test.db` is a disposable dev database, so it is
safe to set it, e.g.:

```
PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION="env setup: test.db is a throwaway dev database" npm test
```

### Behavior notes (by design, not bugs)
- The Home feed (`GET /api/feed`) shows only posts from users you follow — it intentionally excludes your own posts. Your own posts appear on your profile (`/users/[id]`), not on Home.
- Following is one-directional and idempotent; you cannot follow yourself.
