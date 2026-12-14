# Movies API

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![CI](https://github.com/joancubillo95/movies-api/actions/workflows/ci.yml/badge.svg)](https://github.com/joancubillo95/movies-api/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/joancubillo95/movies-api?display_name=tag&sort=semver)](https://github.com/joancubillo95/movies-api/releases)
[![Docker Image](https://img.shields.io/badge/docker-ready-blue)](https://github.com/joancubillo95/movies-api/blob/main/Dockerfile)

A Node.js REST API to manage movies — built as a portfolio project to practice layered API design, dual database support (PostgreSQL & SQL Server), authentication (API key + JWT), Docker, and automated releases.

Based on Miguel Ángel Durán — [curso-node-js](https://github.com/midudev/curso-node-js). See [What This Project Adds](#what-this-project-adds) for what was built on top of the course.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Design Decisions](#design-decisions)
- [What This Project Adds](#what-this-project-adds)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Database Initialization](#database-initialization)
- [Running](#running)
- [Docker](#docker)
- [API Reference](#api-reference)
- [Authentication](#authentication)
- [Testing, CI & Releases](#testing-ci--releases)
- [Security Notes](#security-notes)
- [Known Limitations](#known-limitations)
- [Out of Scope](#out-of-scope)
- [Contributing](#contributing)
- [License](#license)

## Features
- Full CRUD for movies (title, year, director, duration, poster, rate, genre).
- User lookup by ID or username (password hashes are never returned by public reads).
- API key + JWT authentication with access and refresh tokens.
- Role-based access (`admin` required for movie mutations and listing all users).
- PostgreSQL and SQL Server repositories for movies and users behind a shared repository pattern.
- OpenAPI/Swagger documentation at `/api/v1/api-docs`.
- Validation with Zod (request bodies, IDs and environment variables), error mapping per database, Helmet security headers, CORS allowlist, global and login rate limiting, and a health endpoint.
- One-command local demo with Docker Compose (PostgreSQL + API + demo admin).
- Vitest unit, HTTP and integration tests, with coverage reporting in CI.
- Automated releases from `main` with semantic-release.

## Tech Stack
- Node.js 24 (ES Modules), Express 5
- PostgreSQL (`pg`) and SQL Server (`mssql`)
- Zod, bcrypt, jsonwebtoken, helmet, cors, express-rate-limit, swagger-ui-express
- Docker, Docker Compose, Vitest 5, Supertest
- GitHub Actions, Dependabot, semantic-release

## Architecture
The app is split in layers. Dependencies point downward, and the database-specific code lives only in the repositories, the connection classes and the error mappers.

```mermaid
flowchart TD
    Client([HTTP client]) --> MW

    subgraph App["app.js — CreateApp({ moviesRepository, usersRepository })"]
        MW["Global middleware<br/>helmet → CORS → JSON → rate limit → cookies → API key"]
        MW --> Routes["Routers<br/>/ · /auth · /user · /movie · /api-docs"]
        Routes --> Guards["Route guards<br/>authenticateJWT · requireRole · validateIdParam · loginLimiter"]
        Guards --> Controllers["Controllers<br/>Zod validation · HTTP status codes"]
        Controllers --> Services["LoginService<br/>bcrypt · JWT sign/verify"]
        Controllers --> Repos
        Services --> Repos
        Controllers -. errors .-> EH["errorHandler<br/>AppError → JSON response"]
    end

    subgraph Data["Data access (one implementation per database)"]
        Repos["Repositories<br/>MoviesRepository · UsersRepository"]
        Repos --> Mapper["Error mapper<br/>driver error → AppError"]
        Repos --> Conn["Connection<br/>PgDatabase · MssqlDatabase"]
    end

    Conn --> PG[(PostgreSQL<br/>tables · view · procedure)]
    Conn --> MS[(SQL Server<br/>tables · view · procedure)]

    Root["Composition root<br/>pgServer.js · mssqlServer.js"] -. builds and injects .-> App
    Root -. builds .-> Data
```

| Layer | Folder | Responsibility |
|-------|--------|----------------|
| Composition root | `src/server/` | Picks the database, builds connection, error mapper and repositories, injects them into the app and handles `SIGINT`/`SIGTERM`. |
| App & middleware | `src/app.js`, `src/middlewares/` | Security headers, CORS, rate limits, API key, JWT, roles, ID validation, error responses. |
| Routes | `src/routes/` | Map URLs to controller methods and attach route-level guards. |
| Controllers | `src/controllers/` | Validate input with Zod, call services or repositories, choose the HTTP status. |
| Services | `src/services/` | Business logic that is not plain data access (login, token issuing and refresh). |
| Repositories | `src/repositories/pg/`, `src/repositories/mssql/` | SQL, transactions and row mapping for each database. |
| Config | `src/config/` | Environment validation and connection pools. |
| Database scripts | `db/postgres/`, `db/mssql/`, `db/seed/` | Schema, view, stored procedure, users table and demo seed. |

## Design Decisions
**Dependency injection through a composition root.** `CreateApp` receives the repositories instead of importing them. `pgServer.js` and `mssqlServer.js` are the only files that know which database is in use. This keeps controllers database-agnostic and lets tests build the app with fake repositories (`tests/http/health.test.js` passes empty objects).

**One repository and one error mapper per database.** PostgreSQL and SQL Server differ in parameter syntax, transactions, UUID generation and error codes. Instead of hiding that behind an ORM, each database has its own repository, and an error mapper turns driver errors (unique violation, missing field, foreign key) into `AppError` with a 400, 409 or 500 status. Controllers never see a driver error.

**Plain SQL with a view and a stored procedure.** Genres are a normalized table linked through `movie_genres`. Reads go through a movies-with-genres view (`vw_movies_with_genres` in PostgreSQL, `VW_MOVIES_WITH_GENRES` in SQL Server), and genre replacement on update goes through a stored procedure (`SP_UPDATE_MOVIE_GENRES` in PostgreSQL, `UPDATE_MOVIE_GENRES` in SQL Server). Create and update run in a transaction, so a movie is never stored without its genres. The trade-off is SQL written twice, once per database.

**Fail fast on configuration.** Environment variables are validated with a Zod discriminated union on `DB_DRIVER` at startup: only the variables of the selected database are required, JWT secrets must be at least 32 characters and different from each other. A misconfigured server refuses to start instead of failing on the first request.

**Two authentication layers.** The `api-key` header identifies the client application; the JWT identifies the user and their role. Access tokens (30 minutes) travel in the response body; refresh tokens (24 hours) travel only in an `httpOnly`, `secure`, `sameSite=strict` cookie scoped to `/api/v1/auth`. Each token type has its own secret and a `type` claim, and verification pins the algorithm, issuer and audience, so a refresh token cannot be used as an access token.

**Defense in depth on the HTTP edge.** Helmet sets security headers, CORS always allows same-origin requests plus an explicit allowlist (`CORS_ORIGINS`), a global limiter caps each IP at 80 requests per 15 minutes, and the login route allows 5 failed attempts per 15 minutes. Input is validated with Zod and route IDs must be UUIDs before any query runs.

**Swagger from YAML files.** The OpenAPI spec is split in one YAML file per module (`src/swagger/`) and merged at startup, instead of JSDoc comments. The server URL is relative, so the docs work behind any host or port.

**Offset pagination with a stable cross-database order.** List endpoints use `LIMIT/OFFSET` (PostgreSQL) or `OFFSET … FETCH NEXT` (SQL Server) plus a `COUNT` query. They sort on `UPPER(column)` with a binary collation (`"C"` / `Latin1_General_BIN2`), then the column itself, then `id`, so both databases return the same page for ASCII data.

**Idempotent SQL scripts instead of migrations.** The scripts can be run again safely and are also used to build the integration test database and the Docker Compose database. They are a baseline, not a migration history (see [Out of Scope](#out-of-scope)).
## What This Project Adds
The course provides the starting point: an Express movies API with Zod validation, CORS and an MVC structure with an injected model. This project adds:

| Area | Added |
|------|-------|
| Data | PostgreSQL and SQL Server repositories with transactions, a normalized genre table, a view, a stored procedure, error mappers per database, and a SQL Server connection that reconnects on the next request after a failed connection. |
| Security | API key, JWT access/refresh tokens with separate secrets and typed claims, roles, bcrypt, Helmet, CORS allowlist, global and login rate limits, case-insensitive unique usernames, UUID validation. |
| Validation | Stricter movie rules (known genres, year range, poster URL, `rate: 0`, empty bodies), environment validation per database driver. |
| API docs | Complete OpenAPI 3 spec in YAML, served with Swagger UI. |
| Operations | Dockerfile running as non-root, Docker Compose with a seeded demo admin, graceful shutdown on `SIGINT`/`SIGTERM`. |
| Quality | ESLint, unit tests for repositories, error mapper, connection and env config, HTTP tests with Supertest, integration tests against a real PostgreSQL. |
| Delivery | GitHub Actions CI (lint, tests, coverage, Docker build), Dependabot, semantic-release with changelog and GitHub releases. |

## Quick Start
The fastest way to try the API is [Docker Compose](#docker-compose-demo). To run it against your own database:

1. Clone and install:

```bash
git clone https://github.com/joancubillo95/movies-api.git
cd movies-api
npm install
```

2. Copy and edit env:

```bash
cp .env.example .env
```

`.env.example` contains the required keys. Replace the placeholders with your database credentials, API key, and JWT secrets. `JWT_SECRET` and `JWT_REFRESH` must be at least 32 characters and different values. See [Configuration](#configuration) for details.

3. Initialize the database (see [Database Initialization](#database-initialization)).

4. Run:

```bash
# PostgreSQL (default and recommended)
npm run dev:pg

# SQL Server
npm run dev:mssql
```

## Configuration
Environment variables (also listed in `.env.example`). They are validated at startup; the server does not start if any is missing or invalid.

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | No | `development` (default) or `production` |
| `PORT` | Yes | Server port; the Docker image sets it to `8080` |
| `API_KEY` | Yes | API key sent in the `api-key` header |
| `JWT_SECRET` | Yes | Secret used to sign access tokens (minimum 32 characters) |
| `JWT_REFRESH` | Yes | Secret used to sign refresh tokens (minimum 32 characters, different from `JWT_SECRET`) |
| `CORS_ORIGINS` | No | Extra allowed origins, comma separated. Default `http://localhost:5173`. The API's own origin is always allowed. |
| `DB_DRIVER` | Yes | `postgres` or `mssql`. Selects which database variables are validated; the running entry point is still selected by the npm script. |
| `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE` | When `DB_DRIVER=postgres` | PostgreSQL connection |
| `MSSQL_SERVER`, `MSSQL_USER`, `MSSQL_PASSWORD`, `MSSQL_DATABASE` | When `DB_DRIVER=mssql` | SQL Server / Azure SQL connection |

## Database Initialization
Create the database if it does not exist, then connect to **that database** and run the scripts below in order for your chosen backend.

The scripts are non-destructive and idempotent: they do not drop or recreate the database, tables are created only when absent, and the genre seed inserts only missing rows. Views and stored procedures are replaced.

**PostgreSQL** — files in `db/postgres/`:
1. `001_schema.sql`
2. `002_views.sql`
3. `003_stored_procedures.sql`
4. `004_users.sql`

**SQL Server** — files in `db/mssql/`:
1. `001_schema.sql`
2. `002_views.sql`
3. `003_stored_procedures.sql`
4. `004_users.sql`

Both schemas cover the same movies, genres, movie-genre links, movies-with-genres view, genre update procedure, and users table. Both seed the same ten genres: `Drama`, `Action`, `Crime`, `Adventure`, `Sci-Fi`, `Romance`, `Comedy`, `Fantasy`, `Horror`, and `Thriller`.

The `users` table starts empty. For a local PostgreSQL demo you can run `db/seed/demo_admin.sql`, which creates `admin` / `admin123` with the `admin` role. **Never run it in a real environment.** Otherwise, create the first user outside the API before calling JWT-protected endpoints.

## Running
| Command | Description |
|---------|-------------|
| `npm run dev:pg` | Start with nodemon (PostgreSQL) |
| `npm run dev:mssql` | Start with nodemon (SQL Server) |
| `npm start` | Start in production mode (PostgreSQL) |
| `npm run lint` | Lint the project |
| `npm run lint:fix` | Lint and apply fixable changes |
| `npm test` | Run unit and HTTP tests in watch mode |
| `npx vitest run --coverage` | Run unit and HTTP tests once and print coverage |
| `npm run test:integration` | Run integration tests against a test PostgreSQL |

## Docker
### Docker Compose (demo)
```bash
docker compose up --build
```

This starts PostgreSQL 17, runs the schema scripts and the demo admin seed, and starts the API on port `8080`:

- API: `http://localhost:8080/api/v1`
- Swagger UI: `http://localhost:8080/api/v1/api-docs`
- API key: `demo-api-key`
- User: `admin` / `admin123`

All credentials in `docker-compose.yml` are demo values. The refresh cookie is `secure`: it is accepted on `http://localhost`, so `/auth/refresh` works when you call the demo from the same machine. Over plain HTTP on any other host the cookie is not sent and refresh fails; login and every other endpoint still work.

### Image only
```bash
docker build -t movies-api .
docker run -d -p 8080:8080 --env-file .env --name movies-api movies-api
```

The image runs the PostgreSQL entry point as the non-root `node` user and sets `PORT=8080`. Your env file must include `API_KEY`, `DB_DRIVER=postgres`, `JWT_SECRET`, `JWT_REFRESH`, and the `PG_*` variables.

## API Reference
**Base URL:** `http://localhost:<PORT>/api/v1`

**Interactive docs:** `http://localhost:<PORT>/api/v1/api-docs`

All endpoints require the `api-key` header unless noted. Protected routes also require a valid JWT (`Authorization: Bearer <token>`).

### Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | API key | Returns status, API version and server time |

### Authentication
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | API key | Authenticate and receive an access token (5 failed attempts per 15 minutes) |
| POST | `/auth/refresh` | API key + refresh cookie | Issue a new access token |

**Login request body:**
```json
{
  "username": "your_username",
  "password": "your_password"
}
```

**Login response:**
```json
{
  "token": "eyJ...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "user",
    "role": "user"
  }
}
```

The login response also sets a `refreshToken` cookie:

- `httpOnly`
- `sameSite: strict`
- `secure: true` — the cookie is only sent over HTTPS or to `http://localhost`
- path `/api/v1/auth`
- `maxAge` of 1 day

Access tokens expire after 30 minutes. Refresh tokens expire after 1 day.

### Movies
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/movie` | JWT | any | List movies (paginated, see [Pagination](#pagination)) |
| GET | `/movie/:id` | JWT | any | Get a movie by ID |
| POST | `/movie` | JWT | admin | Create a movie |
| PUT | `/movie/:id` | JWT | admin | Replace a movie |
| PATCH | `/movie/:id` | JWT | admin | Partially update a movie |
| DELETE | `/movie/:id` | JWT | admin | Delete a movie (returns 204 No Content) |

IDs must be UUIDs; any other value returns `400`.

**Movie body (create / full update):**
```json
{
  "title": "The Matrix",
  "year": 1999,
  "director": "Lana Wachowski",
  "duration": 136,
  "rate": 8.7,
  "poster": "https://example.com/poster.jpg",
  "genre": ["Action", "Sci-Fi"]
}
```

Accepted genres (validated by Zod and seeded in both databases): `Action`, `Adventure`, `Comedy`, `Crime`, `Drama`, `Fantasy`, `Horror`, `Romance`, `Sci-Fi`, `Thriller`.

### Users
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/user` | JWT | admin | List users (paginated, see [Pagination](#pagination)) |
| GET | `/user/:id` | JWT | any | Get a user by ID |
| GET | `/user/username/:username` | JWT | any | Get a user by username |

User responses expose `id`, `username`, and `role` only — never `password_hash`.

### Pagination
`GET /movie` and `GET /user` return one page at a time.

| Query param | Default | Rules |
|-------------|---------|-------|
| `page` | `1` | Integer, at least `1` |
| `limit` | `20` | Integer, from `1` to `100` |

```json
{
  "data": [ { "id": "550e8400-e29b-41d4-a716-446655440000", "title": "The Matrix", "...": "..." } ],
  "pagination": { "page": 2, "limit": 20, "total": 137, "totalPages": 7 }
}
```

- `totalPages` is `ceil(total / limit)` (`0` when there are no rows).
- A page beyond the last one returns `200` with an empty `data` array.
- An invalid value returns `400`, for example `{ "message": "limit must be at most 100" }`.
- Movies are ordered by title and users by username, case-insensitively, then by id. The order is the same in PostgreSQL and SQL Server.

### Examples
The examples use the [Docker Compose demo](#docker-compose-demo) values: port `8080`, API key `demo-api-key` and user `admin` / `admin123`. Replace them with your own port, key and credentials if you run the API another way. Replace `YOUR_JWT_TOKEN` with the `token` returned by login.

**Login:**
```bash
curl -X POST "http://localhost:8080/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -H "api-key: demo-api-key" \
  -d '{"username":"admin","password":"admin123"}'
```

**List movies (first page of 20):**
```bash
curl -X GET "http://localhost:8080/api/v1/movie?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: demo-api-key"
```

**Get movie by ID:**
```bash
curl -X GET "http://localhost:8080/api/v1/movie/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: demo-api-key"
```

**Create movie (admin):**
```bash
curl -X POST "http://localhost:8080/api/v1/movie" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: demo-api-key" \
  -d '{
    "title": "The Matrix",
    "year": 1999,
    "director": "Lana Wachowski",
    "duration": 136,
    "rate": 8.7,
    "poster": "https://example.com/poster.jpg",
    "genre": ["Action", "Sci-Fi"]
  }'
```

**Partially update a movie (admin):**
```bash
curl -X PATCH "http://localhost:8080/api/v1/movie/550e8400-e29b-41d4-a716-446655440000" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: demo-api-key" \
  -d '{
    "title": "The Matrix Reloaded",
    "year": 2003
  }'
```

**Get a user by username:**
```bash
curl -X GET "http://localhost:8080/api/v1/user/username/admin" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: demo-api-key"
```

## Authentication
Every request must include an `api-key` header matching the `API_KEY` env variable. Swagger UI (`/api/v1/api-docs`) is the only exception.

Protected routes (`/movie`, `/user`) additionally require a Bearer JWT obtained from `/auth/login`. Access tokens carry the user's `id`, `username`, `role`, and a `type` of `access`; refresh tokens carry `id` and a `type` of `refresh`. Access tokens are signed with `JWT_SECRET`, refresh tokens with `JWT_REFRESH`. Both use HS256 with a fixed issuer and audience.

| Role | Permissions |
|------|-------------|
| `user` | Read movies and look up users |
| `admin` | All `user` permissions plus create, update, delete movies and list all users |

Rate limits: 80 requests per 15-minute window per IP for the whole API, and 5 failed login attempts per 15 minutes on `/auth/login`.

## Testing, CI & Releases
```bash
npx vitest run --coverage     # Unit and HTTP tests with coverage
npm run test:integration      # Integration tests (needs a test PostgreSQL)
```

Tests live in:

- `tests/unit/` — PostgreSQL and SQL Server repositories, SQL Server error mapper, PostgreSQL connection, environment and pagination validation.
- `tests/http/` — HTTP tests with Supertest against the app built with fake repositories.
- `tests/integration/` — login, protected routes and the paginated movie and user listings against a real PostgreSQL. The global setup runs the `db/postgres/` scripts first.

Integration tests expect a PostgreSQL with user `test`, password `test` and database `movies_test` on `localhost:5433` (override host and port with `TEST_DB_HOST` and `TEST_DB_PORT`).

**CI** (`.github/workflows/ci.yml`): runs on pushes to `develop`, `release/**`, and `hotfix/**`, and on pull requests targeting `main`, `develop`, `release/**`, or `hotfix/**`. It installs with `npm ci`, lints, runs the unit and HTTP tests with coverage, builds the Docker image, and uploads the coverage report. The release workflow also calls CI for pushes to `main`. Dependabot opens weekly update PRs for npm packages, the Docker base image and GitHub Actions.

**Releases** (`.github/workflows/release.yml`): semantic-release runs on pushes to `main`, updates `CHANGELOG.md`, bumps the package version, and publishes the GitHub release. It does not publish to npm. Conventional Commit headers decide the version: `fix:` produces a patch, `feat:` a minor, and `feat!:` a major release.

## Security Notes
- Never commit `.env` with secrets. Use GitHub Actions secrets or a secret manager in CI/CD.
- Rotate `API_KEY`, `JWT_SECRET`, and `JWT_REFRESH` in production.
- Both JWT secrets are validated at startup as strings of at least 32 characters and must be different values.
- The refresh cookie is marked `secure`, so it requires HTTPS on any host other than `localhost`.
- `docker-compose.yml` and `db/seed/demo_admin.sql` contain demo credentials for local use only.

## Known Limitations
This is a portfolio project, not a production-ready deployment. Current gaps:
- **Fresh database:** outside Docker Compose, the `users` table has no account and there is no sign-up route; create the first user directly in the database.
- **Refresh cookie:** the cookie is always `secure`, so refresh only works over HTTPS or on `http://localhost`. A deployment served over plain HTTP on another host cannot refresh tokens.
- **Sessions:** there is no logout; a refresh token stays valid until it expires.
- **Health:** the health endpoint requires the API key, so it cannot be used directly as an unauthenticated liveness probe.
- **Logs:** errors are written with `console`, not as structured logs.
- **Tests:** integration tests are not run in CI, and controllers are covered only through HTTP and integration tests for health, auth and the paginated listings.

## Out of Scope
These are conscious decisions, not oversights. A real service would need them; this project documents them instead of implementing them.

| Area | What a real service would need |
|------|-------------------------------|
| Data | Versioned migrations, backups and tested restores |
| Operations | Metrics, alerts, a staging environment, continuous deployment and rollback |
| Infrastructure | A secret manager, TLS and pool tuning for a managed database |
| Authentication | Refresh token rotation and revocation, finer-grained permissions on users |
| SQL Server | Tests against a real server, a validated certificate (`trustServerCertificate` is currently `true`) and Unicode columns |

SQL Server is kept because it shows the multi-database design. It receives no new features, but fixes to PATCH, PUT and validation must cover it.

## Contributing
Open an issue or pull request on [GitHub](https://github.com/joancubillo95/movies-api). For larger changes, describe the approach in an issue first.

## License
MIT — see [LICENSE](LICENSE).

## Acknowledgements
- Based on Miguel Ángel Durán — [curso-node-js](https://github.com/midudev/curso-node-js)
