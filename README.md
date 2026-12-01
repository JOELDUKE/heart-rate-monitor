# Heart Rate Monitor

A NestJS REST API for managing patient records and their heart-rate history. Each reading is classified as Low, Normal, or High, and the latest value is stored on the patient record.

## Features

- Create, list, retrieve, update, and delete users.
- Generate a patient ID when a user is created.
- Look up a user by patient ID (identifier-only login).
- Record and classify a BPM reading, retrieve history in newest-first order, and clear history.
- Keep the user's current BPM in sync with newly recorded readings and history deletion.

## Stack and layout

NestJS 11, TypeScript, TypeORM 0.3, PostgreSQL, class-validator, Jest, and Supertest.

```text
src/
  user/                 User API, service, entity, and DTOs
  heart-rate/           Heart-rate API, service, entity, DTOs, and small frontend
  app.module.ts          PostgreSQL and feature-module setup
  main.ts                HTTP server, request validation, and CORS
test/                    Isolated HTTP end-to-end test
```

## Requirements and setup

Use Node.js compatible with the installed NestJS 11 toolchain and PostgreSQL. Install dependencies with `npm install`, then copy `.env.example` to `.env` and set the local database values. The application loads `.env` at startup; production deployments should provide variables through the hosting environment.

```powershell
Copy-Item .env.example .env
npm install
npm run start:dev
```

The service defaults to port 3000 and database `heart_rate_db` on `localhost:5432`. `DB_PASSWORD` has no default; set it in `.env` when PostgreSQL requires a password. `CORS_ORIGIN` is an optional comma-separated allowlist; cross-origin requests are disabled when unset. `PORT` changes the HTTP port.

In development, TypeORM `synchronize` creates/updates tables automatically. Production disables synchronization. This project does not yet include TypeORM migrations; create and review migrations before deploying schema changes to production.

## Commands

```bash
npm run start:dev
npm run build
npm test -- --runInBand
npm run test:e2e -- --runInBand
npm run lint
```

`npm run lint` reports issues without changing files. The e2e test starts an isolated Nest application and does not require PostgreSQL. Unit tests mock repositories.

## API

All JSON request bodies are validated. Extra properties and invalid values are rejected.

| Method | Path                   | Purpose                                                 |
| ------ | ---------------------- | ------------------------------------------------------- |
| GET    | `/`                    | Basic service greeting                                  |
| POST   | `/users`               | Create user (`{ "name": "Alex", "age": 30 }`)           |
| POST   | `/users/login`         | Find user by patient ID (`{ "patientId": "PAT-1234" }`) |
| GET    | `/users`               | List users                                              |
| GET    | `/users/:id`           | Get a user by numeric database ID                       |
| PUT    | `/users/:id`           | Update `name` and/or `age`                              |
| DELETE | `/users/:id`           | Delete a user and cascade-delete their history          |
| POST   | `/heart-rate`          | Record reading (`{ "userId": 1, "bpm": 72 }`)           |
| GET    | `/heart-rate/user/:id` | Read history in descending timestamp order              |
| DELETE | `/heart-rate/user/:id` | Clear history and reset current BPM                     |

Successful user creation returns the persisted user, including its generated `patientId`. A reading returns the persisted record with its `status` and `createdAt`. Missing users return HTTP 404; an unknown patient ID returns HTTP 401. Invalid route IDs and invalid bodies return HTTP 400.

### BPM categories

- Below 60 BPM: `Low`
- 60 through 100 BPM, inclusive: `Normal`
- Above 100 BPM: `High`

The API accepts integer readings from 30 to 200 BPM.

## Limitations and next steps

Patient-ID login only checks possession of an identifier. It is not password-based authentication and does not issue tokens or protect user/health routes. Do not use it as access control for real health data. Add authentication and authorization, production migrations, and deployment-specific security controls before real-world use. Patient IDs are randomly generated four-digit values with a database uniqueness constraint; a rare collision can make creation fail. The included frontend is a static HTML file and is not bundled or served by the NestJS API.
