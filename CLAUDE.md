# ai-mock-interview

A LeetCode-style practice platform: users read a problem, submit code, and poll for the result. The backend is NestJS 12 (ESM) on PostgreSQL 18, with raw SQL through postgres.js and plain-SQL migrations run by dbmate. It's tested with Vitest, linted with oxlint, and boundary-checked with dependency-cruiser.

The frontend in `frontend/` is a React + Vite + TypeScript single-page app with its own `package.json`. In production, Nest serves its build from the same image: the API lives under `/api`, `/health` stays at the root, and every other path gets the app (`docs/decisions/0005-frontend-hosting.md`).

## Start here

- Design spec, the what and why: `docs/superpowers/specs/2026-10-27-day-1-problems-api-design.md`
- Implementation plan, the how, task by task: `docs/superpowers/plans/2026-10-27-day-1-problems-api.md`
- Decisions: section 11 of the spec, and `docs/decisions/`

Read the relevant spec section before changing behavior. Settled decisions reopen only for a new reason.

The spec and plan still describe Drizzle. The data layer has since moved to dbmate, postgres.js, and SafeQL (`docs/decisions/0003-data-layer.md`), so adapt the plan's Drizzle code in Tasks 4 to 9 instead of following it literally. The plan is left unchanged on purpose.

## Commands

Some of these exist only after their plan task is done.

- `docker compose up -d`: start Postgres
- `npm run start:dev`: run the API with reload
- `npm run db:migrate`: apply pending migrations
- `npx dbmate -d src/modules/<module>/migrations new <name>`: create a migration in a module
- `npm run db:seed`: load development data
- `npm run lint`: oxlint, then the dependency-cruiser boundary check
- `npm run typecheck`, `npm test`, `npm run test:e2e` (e2e needs Docker running)
- `npm run test:problems`: runs every reference solution in the problem bank against its tests, through the judge's own driver, with the local `node` and `python3`
- Frontend, from `frontend/`: `npm run dev` (Vite on port 5173, forwarding `/api` to the API on 3000), `npm run lint`, `npm test`, `npm run build` (type-checks, then writes `frontend/dist`, which the API serves when it exists)

## Production

- The site runs at https://dsacurated.dev on AWS (Sydney): one ECS Express Mode service, RDS Postgres and ElastiCache Valkey. DNS is at Cloudflare.
- Merging to `main` deploys while the GitHub variable `SERVICE_LIVE` is `true`, unless only Markdown files or the README's picture changed (`paths-ignore` in `ci.yml`). CI builds the image, runs the release task (migrations, then the problem bank), and rolls out the new version over several minutes.
- The old version keeps serving during a deploy, so a migration must not break the code that's already live. Add first; rename or remove in a later deploy, once nothing uses the old form.
- The app's production settings are in `deploy/app-container.json`, sent in full on every deploy. Add a new required variable from `env.schema.ts` there too, or the new version can't start and AWS keeps the old one. The file holds only the ARNs of secrets; the values live in Secrets Manager.
- This repo and its CI logs are public, so the workflow never prints a task's output or a secret.

## Conventions

- ESM: relative imports end in `.js`, even though the files are `.ts`.
- Modular monolith: business code lives in `src/modules/<name>/`, shared infrastructure in `src/platform/`.
  - Each module owns its tables, created by the migrations in its own `migrations/` folder, and only its repository queries them.
  - Code outside a module imports it only through its `index.ts`.
  - Platform never imports modules, and imports never form a cycle. dependency-cruiser enforces all of this.
- Inside a module: the controller handles HTTP, the service holds the rules, and the repository holds the SQL.
- One Zod schema per shape, in `<name>.dto.ts`, validates requests, allow-lists responses, and generates the OpenAPI docs.
- Every API route is under `/api` (`API_PREFIX` in `src/platform/http/api-prefix.ts`); code that writes a path into a response, such as a cookie's `Path` or a `Location` header, reads it from there.
- Success responses use `{ data, meta? }`. Errors are planned as RFC 9457 Problem Details (`application/problem+json`), but that work is deferred, so Nest's default error body applies until then.
- Queries are raw SQL in postgres.js `sql` templates, which send values as parameters. Never build SQL by joining strings. SafeQL checks queries against the dev database once it's set up (plan Task 7).
- API reads select explicit columns and never select secret columns such as `reference_solution`.
- Problems live in `src/modules/problems/bank/problems/<slug>.ts`, one file each, listed in `bank/index.ts` in topic order; `npm run db:seed` loads them, updating existing ones by slug, and every production deploy does the same. Starter code and each statement's examples are generated from the problem's `params` and `tests` (`bank/compose.ts`), so never write them by hand. Every expected answer must have exactly one correct form, because the judge compares printed text, and numbers must be integers below 2^53, because Python prints `2.0` where JavaScript prints `2`. After adding or changing a problem, run `npm run test:problems`.
- Migrations are plain SQL files run by dbmate, with `-- migrate:up` and `-- migrate:down` sections. Never edit a migration that has already run; write a new one. Add each new module's `migrations/` folder to the `db:migrate` script with another `-d`, and to the Dockerfile's `COPY` lines.
- Locally, `DATABASE_URL` ends in `?sslmode=disable`, because dbmate requires TLS by default and the Docker database has none. `db:migrate` passes `--no-dump-schema` because the dump needs a `pg_dump` at least as new as Postgres 18, and the local one is older.
- `UPDATE` statements set `updated_at = now()` themselves; no trigger does it.
- Pinned versions: postgres.js stays on v3 until v4 has settled; TypeScript 6, because dependency-cruiser needs a version below 7; Node 26.
- Log with Nest's `Logger`; `console` is a lint error.
- Tests check behavior through HTTP against a real Postgres (Testcontainers). Unit tests cover pure logic only. Tests can be written after a feature is built, so they don't interrupt the build.
- Frontend: types in `frontend/src/api/types.ts` copy the backend's DTO schemas by hand, so change both together. Server data goes through TanStack Query hooks in `frontend/src/api/queries.ts`. Relative imports have no extension there (Vite resolves them).
- Comments explain why, never what.
- Record each significant decision as a short note in `docs/decisions/`.

## Collaboration

- Before recommending a tool or design choice, lay out the options with their trade-offs. Define jargon in plain words.
