# API Design Assignment

## SteamDB GraphQL API

## Table of Contents

- [Objective](#objective)
- [Implementation Type](#implementation-type)
- [Links and Testing](#links-and-testing)
- [Testing & Usage](#testing--usage)
- [Dataset](#dataset)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Design Decisions](#design-decisions)
- [Core Technologies](#core-technologies)
- [Reflection](#reflection)
- [Acknowledgements](#acknowledgements)
- [Requirements](#requirements)

## Objective

A GraphQL API serving a dataset of ~27,000 videogames from the Steam platform. The API allows users to query three main resources:

1. `game`
2. `developer`
3. `publisher`

and perform CRUD operations on the `game` resource. Built with [Node.js](https://nodejs.org/en), [Apollo Server](https://www.apollographql.com/docs/apollo-server), and [PostgreSQL](https://www.postgresql.org/).

Queryable via the Apollo Sandbox or via curl/Postman.

## Implementation Type

GraphQL

## Links and Testing

| | URL / File |
|---|---|
| **Production API** | https://cu3063.camp.lnu.se/graphql |
| **GraphQL Playground** | https://cu3063.camp.lnu.se/graphql |
| **Postman Collection** | `postman/SteamDB_API.postman_collection.json` |
| **Production Environment** | `postman/production.postman_environment.json` |
| **Postman Documentation** | https://documenter.getpostman.com/view/52341792/2sBXiknWKu |

**The examiner can verify tests in one of the following ways:**

1. ~~**CI/CD pipeline** — check the pipeline output in GitLab for test results.~~
2. **Run manually** — no setup needed, this runs the entire test suite (28 tests)
   ```bash
   newman run postman/SteamDB_API.postman_collection.json -e postman/production.postman_environment.json --verbose --insecure
   ```
`--verbose` — prints detailed output, including the response body of each request (necessary to see GraphQL errors), instead of just a summary at the end.

`--insecure` — skips SSL certificate verification. Necessary because the VM's (Cumulus) certificate is self-signed or not fully trusted.

## Testing & Usage

### Run the full test suite
```bash
newman run postman/SteamDB_API.postman_collection.json -e postman/production.postman_environment.json --verbose --insecure
```

`--verbose` — prints detailed output including response bodies (necessary to see GraphQL errors).  
`--insecure` — skips SSL verification (VM uses a self-signed certificate).

---

### Interactive playground (Apollo Sandbox)

Available at: **https://cu3063.camp.lnu.se/graphql**

Queries work without authentication. For mutations, a JWT token is required.

#### 1. Get a token
```bash
newman run postman/register_and_login_for_token.json -e postman/production.postman_environment.json --insecure
```

Copy the token from the `Login - success` response.

#### 2. Add the token as a header in the Sandbox

In the Apollo Sandbox, open the **Headers** tab and add:

| Header | Value |
|---|---|
| `Authorization` | `Bearer <your_token>` |

## Dataset

| Field | Description |
|---|---|
| **Dataset source** | [Kaggle — Steam Games Dataset by Nik Davis](https://www.kaggle.com/datasets/nikdavis/steam-store-games) |
| **Size** | ~27,000 rows |
| **Primary resource (CRUD)** | Game (appid, developer, genres, name, price, publisher, release_date) |
| **Secondary resource 1 (read-only)** | Developer (games_developed, name) |
| **Secondary resource 2 (read-only)** | Publisher (games_published, name) |

## Configuration

Copy `.env.example` to `.env` and fill in the required values:

```bash
cp .env.example .env
```

`DB_*` variables are used by the Node.js app to connect to PostgreSQL.

`POSTGRES_*` variables are used by the PostgreSQL Docker image to create the superuser and database on first initialization. They can share the same values as their `DB_*` counterparts.

| Variable | Description | Default |
|---|---|---|
| `DB_USER` | PostgreSQL username | |
| `DB_HOST` | PostgreSQL host | `postgres` |
| `DB_NAME` | PostgreSQL database name | |
| `DB_PASSWORD` | PostgreSQL password | |
| `DB_PORT` | PostgreSQL port | `5432` |
| `APP_PORT` | Apollo Server port | `4000` |
| `CSV_PATH` | Path to the Steam dataset CSV | `data/steam.csv` |
| `POSTGRES_USER` | PostgreSQL superuser (used by Docker) | |
| `POSTGRES_PASSWORD` | PostgreSQL superuser password (used by Docker) | |
| `POSTGRES_DB` | PostgreSQL database name (used by Docker) | |
| `JWT_SECRET` | Secret key for signing JWT tokens | |

## Running the Application

Running the application is very simple, all installs, including the *seed script* have been automated and run on startup. No manual seeding script is required.

### Using Docker Compose (recommended)

```bash
docker compose up --build -d
```

This starts both the app and PostgreSQL, seeds the database, and launches the Apollo Server.

### NPM scripts

| Script | Description |
|---|---|
| `npm run dev` | Start locally with Docker Compose using `.env.local` |
| `npm run dev:down` | Stop and remove local containers and volumes |
| `npm run prod` | Start production with Docker Compose using `.env` |
| `npm run prod:down` | Stop and remove production containers and volumes |


## Design Decisions

### Authentication

[JWT](https://github.com/auth0/node-jsonwebtoken) was chosen as it was explicitly requested in [issue #3](https://gitlab.lnu.se/1dv027/student/ml227cr/assignment-api-design/-/issues/3).
The client registers an account (simple username and password) and receives a token upon login. That token is then included in the `Authorization` header as `Bearer <token>` for all write operations. I never considered another solution, let's say session-based auth, because it is more difficult to implement and there was no requirement to invalidate tokens. Additionally, for this simple "API sandbox" application with no critical user data (e.g. e-mail, phone numbers etc.) a JWT as auth was an easy call.

### API Design

The schema is built around three types: `Game`, `Developer`, and `Publisher`. `Developer` and `Publisher` are read-only and derived from the games table — they include nested `games_developed` and `games_published` fields respectively, which return a list of `Game` objects. This allows clients to fetch a developer or publisher and all their games in a single query.

Pagination is implemented on the `games` query via a `GameConnection` wrapper type that returns `games`, `totalCount`, `limit`, and `offset`. `Limit` and `offset` are optional parameters and as such they have default values.

All queries and mutations are served from the single `/graphql` endpoint.

### Error Handling

The API follows standard GraphQL error handling — all responses return HTTP 200, with errors communicated in the `errors` array of the response body. Each error includes a `message` and an `extensions.code` field (e.g. `UNAUTHENTICATED`, `BAD_REQUEST`). [Some are provided by Apollo Server](https://www.apollographql.com/docs/apollo-server/data/errors#built-in-error-codes), some are custom errors designed to simulate standard HTTP error codes such as `400 Bad Request`, `401 Unauthorized` and `404 Not Found` as specified in issues [#3](https://gitlab.lnu.se/1dv027/student/ml227cr/assignment-api-design/-/issues/3) and [#4](https://gitlab.lnu.se/1dv027/student/ml227cr/assignment-api-design/-/issues/4).

Write operations (mutations) that require authentication return the equivalent of `401 Unauthorized` if no valid JWT is provided in the `Authorization` header, as specified in the aforementioned issues.

## Core Technologies

| Technology | Reason |
|---|---|
| **Apollo Server** | Modern, well-documented GraphQL server with built-in sandbox |
| **Node.js** | Familiar |
| **PostgreSQL** | Wanted to learn relational databases; widely used |
| **pg** | PostgreSQL client for Node.js |
| **Docker & Docker Compose** | Familiar, containerized deployment |
| **Nginx** | Reverse proxy on the VM, handles SSL via Certbot |
| **jsonwebtoken** | Familiar, popular JWT solution |
| **bcrypt** | Familiar, popular password hashing solution |
| **csv-parser** | Familiar, zero-dependency CSV-parser |
| **graphql** | Required peer dependency for Apollo Server |

## Reflection

This was such a large assignment, I kind of wish it had been an group exercise. Working with large datasets and an API design has been very fun, but also exhausting because the project itself includes so many things that add up:
* Documentation
* Authentication/Authorization solutions
* Schema and infrastructure design
* Deployment
* ... and more

And naturally, as always, I wish there'd be some kind of group session to compare each others' implementations. Especially with GraphQL seeing as it was my first encounter with the tech.

## Acknowledgements

Big thank you to Nik Davis for the clean dataset provided for free on Kaggle — it was very easy to work with. Equally big thank you to FreeCodeCamp for excellent guides on PostgreSQL and relational databases. Big thanks to the Apollo team for great documentation on typeDefs and resolvers.

## Requirements

See [all requirements in Issues](https://gitlab.lnu.se/1dv027/student/ml227cr/assignment-api-design/-/issues?sort=created_date&state=all&first_page_size=20). Close issues as you implement them.

### Functional Requirements — Common

| Requirement | Issue | Status |
|---|---|---|
| Data acquisition — choose and document a dataset (1000+ data points) | [#1](../../issues/1) | ✅|
| Full CRUD for primary resource, read-only for secondary resources | [#2](../../issues/2) | ✅ |
| JWT authentication for write operations | [#3](../../issues/3) | ✅ |
| Error handling (400, 401, 404 with consistent format) | [#4](../../issues/4) | ✅ |
| Filtering and pagination for large result sets | [#17](../../issues/17) | ✅ |

### Functional Requirements — GraphQL

| Requirement | Issue | Status |
|---|---|---|
| Queries and mutations via single `/graphql` endpoint | [#14](../../issues/14) | ✅ |
| At least one nested query | [#15](../../issues/15) | ✅ |
| GraphQL Playground available | [#16](../../issues/16) | ✅ |

### Non-Functional Requirements

| Requirement | Issue | Status |
|---|---|---|
| API documentation (Swagger/OpenAPI or Postman) | [#6](../../issues/6) | ✅ |
| Automated Postman tests (20+ test cases, success + failure) | [#7](../../issues/7) | ✅ |
| CI/CD pipeline running tests on every commit/MR | [#8](../../issues/8) | Won't do |
| Seed script for sample data | [#5](../../issues/5) | ✅ |
| Code quality (consistent standard, modular, documented) | [#10](../../issues/10) | ✅ |
| Deployed and publicly accessible | [#9](../../issues/9) | ✅ |
| Peer review reflection submitted on merge request | [#11](../../issues/11) | ✅ |
