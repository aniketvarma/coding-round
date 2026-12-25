# DSA Curated

[![CI](https://github.com/aniketvarma/coding-round/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/aniketvarma/coding-round/actions/workflows/ci.yml)

A LeetCode-style practice site for coding interviews. Read a problem, write a solution in JavaScript or Python, and a judge runs it against hidden tests.

**Try it at [dsacurated.dev](https://dsacurated.dev).** Anyone can read the problems; submitting needs a Google sign-in.

![The Two Sum problem beside a wrong solution. The judge shows the first failing test: its input, the expected answer, and what the code returned.](.github/readme/problem-page.png)

- **50 problems in 13 topics**, from arrays and hashing to graphs and dynamic programming.
- **Failures you can learn from.** A wrong answer shows the first failing test: its input, the expected answer, and what your code returned and printed.
- **Progress that stays.** The list marks what you've solved, and a solved problem opens on your latest accepted code.

## Built with

| Part | Tools |
| --- | --- |
| Backend | NestJS 12, TypeScript, PostgreSQL 18, postgres.js, dbmate, BullMQ, Zod |
| Frontend | React 19, Vite, TanStack Query, CodeMirror 6 |
| Tests | Vitest, Supertest, Testcontainers |
| Production | Docker, GitHub Actions, AWS (ECS, RDS, ElastiCache) |

## How a submission is judged

A run can take up to a minute, so the API doesn't make the browser wait for it. It saves the submission, queues a job and answers straight away. A worker does the rest while the browser checks back.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant Q as Queue
    participant P as PostgreSQL
    participant W as Worker
    participant J as OnlineCompiler

    B->>A: POST /api/submissions
    A->>P: Save the submission as queued
    A->>Q: Add a job with its id
    A-->>B: 202 Accepted, with its id
    par In the background
        Q->>W: Next job
        W->>P: Mark it running
        W->>J: Run the code against the tests
        J-->>W: How each test went
        W->>P: Save the verdict
    and Every second until judged
        B->>A: GET /api/submissions/{id}
        A-->>B: Status, then the verdict
    end
```

The queue is BullMQ on Valkey, the open-source fork of Redis. [OnlineCompiler](https://onlinecompiler.io) runs the code on its own servers, so users' code never runs on this one.

## Design decisions

**The database is the source of truth, not the queue.** Saving a submission and queueing its job can't share a transaction, so a crash or an outage between the two would strand it. Every 30 seconds, a [reconciler](src/modules/submissions/submissions.reconciler.ts) checks submissions stuck for over a minute against the queue and puts back any missing job. A job's id is its submission's id, so adding one twice is harmless.

**Rate limits pause the queue.** When OnlineCompiler says to slow down, the [worker](src/modules/submissions/submissions.processor.ts) waits as long as it's told to, and the submission doesn't lose one of its three attempts.

**Sessions instead of JWTs.** Signing out deletes the session's row, which ends it at once, even for a stolen cookie. The [table](src/modules/auth/migrations/20261215110223_create_users_and_sessions.sql) holds only a hash of each cookie's token, so a leaked copy can't sign anyone in.

**Plain SQL, checked by the linter.** Queries are SQL in [postgres.js](https://github.com/porsager/postgres) templates. [SafeQL](https://safeql.dev) checks each one against a migrated database, so a misspelt column or a wrong result type fails CI.

**Problems are tested too.** Each problem is [one file](src/modules/problems/bank/problems/two-sum.ts), and its starter code and examples are generated from it. CI runs the JavaScript and Python reference solutions through the judge's own driver, to catch a wrong expected answer before a user does.

**One image serves everything.** The API also serves the built React app, so the whole site has one origin and the session cookie needs no cross-origin setup.

## Deployment

Every merge to `main` goes live once the checks pass, unless it only changes documentation. [GitHub Actions](.github/workflows/ci.yml) builds the image and runs the migrations as a one-off task. AWS then moves traffic to the new version in steps while the old one keeps serving.

## Run it locally

You need Node 26 and Docker.

```bash
git clone https://github.com/aniketvarma/coding-round.git
cd coding-round
npm ci
npm ci --prefix frontend
cp .env.example .env
```

In `.env`, give `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` a value, because the API won't start while they're empty. Any text will do until you want to sign in. Then start the databases and the API:

```bash
docker compose up --wait
npm run db:migrate
npm run db:seed
npm run start:dev
```

In a second terminal, start the frontend:

```bash
npm run dev --prefix frontend
```

The site is at http://localhost:5173, and the API's docs are at http://localhost:3000/api/docs.

**To sign in and submit,** create a web application client in the [Google console](https://console.developers.google.com/auth/clients) with `http://localhost:5173/api/auth/google/callback` as an authorized redirect URI. Put its id and secret in `.env`.

**To judge code for real,** set `CODE_RUNNER=onlinecompiler` in `.env` and add an OnlineCompiler API key as `ONLINECOMPILER_API_KEY`. The default, `fake`, accepts every submission.

## Tests and checks

| Command | What it checks |
| --- | --- |
| `npm test` | The backend's logic, in unit tests |
| `npm run test:e2e` | The API over HTTP, with PostgreSQL and Valkey in containers |
| `npm run test:problems` | Every reference solution against its tests; needs `python3` |
| `npm run lint` | Code rules, and every SQL query against the running database |
| `npm run typecheck` | Types |
| `npm test --prefix frontend` | The frontend's logic, in unit tests |

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/modules/` | `problems`, `submissions` and `auth`. Each owns its routes, rules, SQL and migrations, and the rest of the app uses it only through its `index.ts`. |
| `src/platform/` | What the modules share: settings, the database and queue connections, the health check |
| `frontend/` | The React app |
| `test/` | End-to-end tests |
| `deploy/` | Production settings, without the secrets |
