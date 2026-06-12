# AGENTS.md

## Cursor Cloud specific instructions

`mini-x` is a Next.js 15 (App Router) + Prisma + SQLite project. Scripts live in `package.json`
(`dev`, `build`, `lint`, `test`, `db:push`, `db:seed`).

### Current state (important)
This repo is currently a **scaffold**. Only `prisma/schema.prisma` and the `tests/` suite exist; the
application implementation described in `.cursor/plans/minix_twitter_prototype_d6795c22.plan.md`
(`lib/db.ts`, `lib/auth.ts`, `lib/services/*`, `app/api/**`, frontend pages, `prisma/seed.ts`) is **not yet written**. Consequences until that code is implemented:
- `npm run dev` and `npm run lint` fail with "Couldn't find any `pages` or `app` directory" — they need at least one route under `app/`.
- `npm test` fails to collect because `tests/*` import `@/lib/services/*`, which don't exist yet. The vitest runner, tsconfig path aliases (`@/*`), and Prisma test DB setup themselves work correctly.

### Database / env
- A local `.env` with `DATABASE_URL="file:./dev.db"` is required for Prisma in dev (path is relative to `prisma/`). Run `npm run db:push` to (re)sync the dev DB.
- Tests use an isolated `file:./test.db` (set in `vitest.config.ts`), reset before each run by `tests/global-setup.ts`.

### Gotcha: running tests requires Prisma AI-action consent
`tests/global-setup.ts` runs `prisma db push --force-reset` on the throwaway `test.db`. Prisma 6.19+
blocks destructive ops when invoked by an AI agent unless the env var
`PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION` is set. `test.db` is a disposable dev database, so it is
safe to set it, e.g.:

```
PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION="env setup: test.db is a throwaway dev database" npm test
```
