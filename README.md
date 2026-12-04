# Movies API

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![CI](https://github.com/joancubillo95/movies-api/actions/workflows/ci.yml/badge.svg)](https://github.com/joancubillo95/movies-api/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/joancubillo95/movies-api?display_name=tag&sort=semver)](https://github.com/joancubillo95/movies-api/releases)
[![Docker Image](https://img.shields.io/badge/docker-ready-blue)](https://github.com/joancubillo95/movies-api/blob/main/Dockerfile)

A Node.js REST API to manage movies — built as a portfolio project to practice layered API design, dual database support (PostgreSQL & SQL Server), authentication (API key + JWT), Docker, and Azure SQL integration.

Based on Miguel Ángel Durán — [curso-node-js](https://github.com/midudev/curso-node-js).

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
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
- [Contributing](#contributing)
- [License](#license)

## Features
- Full CRUD for movies (title, year, director, duration, poster, rate, genre).
- User lookup by ID or username (password hashes are never returned by public reads).
- API key + JWT authentication with access and refresh tokens.
- Role-based access (`admin` required for movie mutations and listing all users).
- PostgreSQL and SQL Server repositories for movies and users behind a shared repository pattern.
- OpenAPI/Swagger documentation at `/api/v1/api-docs`.
- Validation with Zod, centralized error handling, rate limiting, and a health endpoint.
- Vitest unit tests with coverage reporting in CI.
- Automated releases from `main` with semantic-release.

## Tech Stack
- Node.js 24 (ES Modules), Express 5
- PostgreSQL (`pg`) and SQL Server (`mssql`)
- Zod, bcrypt, jsonwebtoken, express-rate-limit, swagger-ui-express
- Docker, Vitest 5
- GitHub Actions, semantic-release

## Quick Start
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

`.env.example` contains the required keys. Replace the placeholders with your database credentials, API key, and JWT secrets. `JWT_SECRET` and `JWT_REFRESH` must be at least 32 characters and should be different values. See [Configuration](#configuration) for details.

3. Initialize the database (see [Database Initialization](#database-initialization)).

4. Run:

```bash
# PostgreSQL (default and recommended)
npm run dev:pg

# SQL Server
npm run dev:mssql
```

## Configuration
Environment variables (also listed in `.env.example`):

| Variable | Required | Used by | Description |
|----------|----------|---------|-------------|
| `DB_DRIVER` | Yes | Env validation | `postgres` or `mssql`. The running entry point is still selected by the npm script. |
| `DB_USER` | Yes | Both databases | Database username |
| `DB_PASSWORD` | Yes | Both databases | Database password |
| `DB_DATABASE` | Yes | Both databases | Database name |
| `DB_HOST` | PostgreSQL | PostgreSQL | PostgreSQL host |
| `DB_PORT` | PostgreSQL | PostgreSQL | PostgreSQL port |
| `DB_SERVER` | SQL Server | SQL Server / Azure SQL | SQL Server host |
| `API_KEY` | Yes | All requests except Swagger UI | API key sent in the `api-key` header |
| `JWT_SECRET` | Yes | Auth | Secret used to sign access tokens (minimum 32 characters) |
| `JWT_REFRESH` | Yes | Auth | Secret used to sign refresh tokens (minimum 32 characters; use a different value from `JWT_SECRET`) |
| `PORT` | Yes | Server | Server port; the Docker image sets it to `8080` |
| `NODE_ENV` | No | Error handling | `development` (default) or `production` |

## Database Initialization
Create the database named by `DB_DATABASE` if it does not exist, then connect to **that database** and run the scripts below in order for your chosen backend.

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

Both schemas cover the same movies, genres, movie-genre links, movies-with-genres view, genre update procedure, and users table. Both seed the same ten genres: `Drama`, `Action`, `Crime`, `Adventure`, `Sci-Fi`, `Romance`, `Comedy`, `Fantasy`, `Horror`, and `Thriller`. The `users` table starts empty; create the first user outside the API before calling JWT-protected endpoints.

## Running
| Command | Description |
|---------|-------------|
| `npm run dev:pg` | Start with nodemon (PostgreSQL) |
| `npm run dev:mssql` | SQL Server entry point |
| `npm start` | Start in production mode (PostgreSQL) |
| `npm run lint` | Lint the project |
| `npm run lint:fix` | Lint and apply fixable changes |
| `npm test` | Run Vitest in watch mode |
| `npx vitest run --coverage` | Run the test suite once and print coverage |

## Docker
Build:

```bash
docker build -t movies-api .
```

Run (env file required):

```bash
docker run -d -p 8080:8080 --env-file .env --name movies-api movies-api
```

The image runs the PostgreSQL entry point and sets `PORT=8080`. Your env file must include `API_KEY`, `DB_DRIVER`, `JWT_SECRET`, `JWT_REFRESH`, and the PostgreSQL connection variables.

## API Reference
**Base URL:** `http://localhost:<PORT>/api/v1`

**Interactive docs:** `http://localhost:<PORT>/api/v1/api-docs`

All endpoints require the `api-key` header unless noted. Protected routes also require a valid JWT (`Authorization: Bearer <token>`).

### Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | API key | Returns API version and server time |

### Authentication
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | API key | Authenticate and receive an access token |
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
- `secure: true` — the cookie is only sent over HTTPS
- path `/api/v1/auth`
- `maxAge` of 1 day

Access tokens expire after 30 minutes. Refresh tokens themselves expire after 1 day.

### Movies
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/movie` | JWT | any | List all movies |
| GET | `/movie/:id` | JWT | any | Get a movie by ID |
| POST | `/movie` | JWT | admin | Create a movie |
| PUT | `/movie/:id` | JWT | admin | Replace a movie |
| PATCH | `/movie/:id` | JWT | admin | Partially update a movie |
| DELETE | `/movie/:id` | JWT | admin | Delete a movie(returns 204 No Content) |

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

Genres accepted by Zod: `Action`, `Adventure`, `Comedy`, `Crime`, `Drama`, `Fantasy`, `Horror`, `Romance`, `Sci-Fi`, `Thriller`.

Genres currently seeded in the database: `Action`, `Adventure`, `Comedy`, `Crime`, `Drama`, `Fantasy`, `Horror`, `Romance`, `Sci-Fi`, and `Thriller`.

### Users
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/user` | JWT | admin | List all users |
| GET | `/user/:id` | JWT | any | Get a user by ID |
| GET | `/user/username/:username` | JWT | any | Get a user by username |

User responses expose `id`, `username`, and `role` only — never `password_hash`.

### Examples

**Login:**
```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -H "api-key: YOUR_API_KEY" \
  -d '{"username":"user","password":"pass"}'
```

**List movies:**
```bash
curl -X GET "http://localhost:3000/api/v1/movie" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: YOUR_API_KEY"
```

**Get movie by ID:**
```bash
curl -X GET "http://localhost:3000/api/v1/movie/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: YOUR_API_KEY"
```

**Create movie (admin):**
```bash
curl -X POST "http://localhost:3000/api/v1/movie" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: YOUR_API_KEY" \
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
curl -X PATCH "http://localhost:3000/api/v1/movie/550e8400-e29b-41d4-a716-446655440000" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: YOUR_API_KEY" \
  -d '{
    "title": "The Matrix Reloaded",
    "year": 2003
  }'
```

**Get a user by username:**
```bash
curl -X GET "http://localhost:3000/api/v1/user/username/your_username" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "api-key: YOUR_API_KEY"
```

## Authentication
Every request must include an `api-key` header matching the `API_KEY` env variable. Swagger UI (`/api/v1/api-docs`) is the only exception.

Protected routes (`/movie`, `/user`) additionally require a Bearer JWT obtained from `/auth/login`. Access tokens carry the user's `id`, `username`, `role`, and a `type` of `access`; refresh tokens carry `id` and a `type` of `refresh`. Access tokens are signed with `JWT_SECRET`, refresh tokens with `JWT_REFRESH`.

| Role | Permissions |
|------|-------------|
| `user` | Read movies and look up users |
| `admin` | All `user` permissions plus create, update, delete movies and list all users |

Rate limiting is configured globally for 20 requests per 15-minute window per IP.

## Testing, CI & Releases
```bash
npm test                      # Vitest watch mode
npx vitest run --coverage     # One-off test run with coverage
npm run dev:pg                # Development server (PostgreSQL)
npm run dev:mssql             # SQL Server entry point
npm start                     # Production start (PostgreSQL)
```

Run `npx vitest run --coverage` for current results. Tests live in:

- `tests/unit/db/pg/movies.postgres.repository.test.js` — PostgreSQL movie repository
- `tests/unit/db/mssql/movies.mssql.repository.test.js` — SQL Server movie repository
- `tests/unit/db/mssql/users.repository.test.js` — SQL Server users repository
- `tests/unit/db/mssql/mssqlErrorMapper.test.js` — SQL Server error mapper

**CI** (`.github/workflows/ci.yml`): runs on pushes to `develop`, `release/**`, and `hotfix/**`, and on pull requests targeting `main`, `develop`, `release/**`, or `hotfix/**`. It installs with `npm ci`, lints, runs the tests with coverage, builds the Docker image, and uploads the coverage report. The release workflow also calls CI for pushes to `main`.

**Releases** (`.github/workflows/release.yml`): semantic-release runs on pushes to `main`, updates `CHANGELOG.md`, bumps the package version, and publishes the GitHub release. It does not publish to npm. `.releaserc.json` uses unscoped Conventional Commit headers: `fix:` produces a patch, `feat:` a minor, and `feat!:` a major release.

## Security Notes
- Never commit `.env` with secrets. Use GitHub Actions secrets or Azure Key Vault in CI/CD.
- Rotate `API_KEY`, `JWT_SECRET`, and `JWT_REFRESH` in production.
- Both JWT secrets are validated at startup as strings of at least 32 characters and should be configured with different values.
- The refresh cookie is marked `secure`, so it requires HTTPS.
- For production, prefer a versioned migration tool (Flyway, Knex, etc.). The SQL scripts here are an idempotent baseline, not a migration history or rollback mechanism.

## Known Limitations
This is a portfolio project, not a production-ready deployment. Current gaps:
- **Fresh database:** the `users` table has no seeded account or built-in bootstrap route; create the first user outside the API before using JWT-protected endpoints.
- **Refresh cookie:** the cookie is always `secure`, so it is only sent over HTTPS, including in development.
- **Test coverage:** unit tests cover the PostgreSQL movie repository, the SQL Server movie and users repositories, and the SQL Server error mapper; controllers and auth services are not covered yet.

## Contributing
Open an issue or pull request on [GitHub](https://github.com/joancubillo95/movies-api). For larger changes, describe the approach in an issue first.

## License
MIT — see [LICENSE](LICENSE).

## Acknowledgements
- Based on Miguel Ángel Durán — [curso-node-js](https://github.com/midudev/curso-node-js)

