# 📅 Calendar App

A production-ready **full-stack calendar application** built with **React**, **TypeScript**, **Node.js**, **Express**, and **SQLite**, structured following strict **Clean Architecture** principles.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Clean Architecture Layers](#clean-architecture-layers)
5. [Getting Started](#getting-started)
6. [Available Scripts](#available-scripts)
7. [API Reference](#api-reference)
8. [Environment Variables](#environment-variables)
9. [Testing](#testing)
10. [Contributing](#contributing)

---

## Overview

Calendar App lets users create, view, update, and delete calendar events. It enforces **scheduling conflict detection** so no two events can overlap, supports **recurrence rules**, and provides a clean REST API consumed by a React SPA.

---

## Tech Stack

| Layer        | Technology                                        |
|--------------|---------------------------------------------------|
| Frontend     | React 18, TypeScript, Vite, React Query, React Router |
| Backend      | Node.js 18+, Express 4, TypeScript                |
| Database     | SQLite (via `better-sqlite3`)                     |
| Validation   | Zod (HTTP layer), domain invariants (entity constructors) |
| Testing      | Jest + ts-jest (server), Vitest + Testing Library (client) |
| Linting      | ESLint + @typescript-eslint                       |
| Formatting   | Prettier                                          |

---

## Project Structure

```
calendar-app/
├── packages/
│   ├── server/                        # Node.js / Express API
│   │   └── src/
│   │       ├── domain/                # ① Entities, Value Objects, Repository interfaces
│   │       │   ├── entities/
│   │       │   │   └── Event.ts
│   │       │   ├── value-objects/
│   │       │   │   ├── EventId.ts
│   │       │   │   └── DateRange.ts
│   │       │   ├── repositories/
│   │       │   │   └── IEventRepository.ts
│   │       │   ├── services/
│   │       │   │   └── EventConflictService.ts
│   │       │   └── errors/
│   │       │       └── DomainError.ts
│   │       ├── application/           # ② Use Cases, DTOs, Mappers, Ports
│   │       │   ├── use-cases/
│   │       │   │   ├── CreateEventUseCase.ts
│   │       │   │   ├── GetEventUseCase.ts
│   │       │   │   ├── GetEventsByRangeUseCase.ts
│   │       │   │   ├── UpdateEventUseCase.ts
│   │       │   │   ├── DeleteEventUseCase.ts
│   │       │   │   └── ListEventsUseCase.ts
│   │       │   ├── dtos/
│   │       │   │   └── EventDTO.ts
│   │       │   ├── mappers/
│   │       │   │   └── EventMapper.ts
│   │       │   ├── ports/
│   │       │   │   └── IIdGenerator.ts
│   │       │   └── errors/
│   │       │       └── ApplicationError.ts
│   │       ├── infrastructure/        # ③ SQLite, UUID adapter, env config
│   │       │   ├── database/
│   │       │   │   ├── DatabaseClient.ts
│   │       │   │   ├── migrate.ts
│   │       │   │   └── migrations/
│   │       │   │       └── 001_create_events.sql
│   │       │   ├── repositories/
│   │       │   │   └── SQLiteEventRepository.ts
│   │       │   ├── adapters/
│   │       │   │   └── UuidIdGenerator.ts
│   │       │   └── config/
│   │       │       └── env.ts
│   │       ├── interfaces/            # ④ Express controllers, routes, middleware
│   │       │   └── http/
│   │       │       ├── app.ts
│   │       │       ├── controllers/
│   │       │       │   └── EventController.ts
│   │       │       ├── routes/
│   │       │       │   └── eventRoutes.ts
│   │       │       └── middleware/
│   │       │           ├── errorHandler.ts
│   │       │           └── notFound.ts
│   │       └── index.ts               # Composition root (DI wiring)
│   └── client/                        # React SPA
│       └── src/
│           ├── api/
│           ├── components/
│           ├── hooks/
│           ├── pages/
│           ├── styles/
│           ├── types/
│           ├── App.tsx
│           └── main.tsx
├── src/                               # Clean Architecture layer stubs
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   └── interfaces/
├── architecture.json
├── CLAUDE.md
├── .prettierrc
├── .editorconfig
├── .gitignore
└── README.md
```

---

## Clean Architecture Layers

This project enforces **Clean Architecture** (also known as Hexagonal / Ports & Adapters). Dependencies **always point inward** — outer layers depend on inner layers, never the reverse.

```
┌─────────────────────────────────────────────┐
│              interfaces/                    │  HTTP controllers, routes, CLI
│  ┌───────────────────────────────────────┐  │
│  │           application/               │  │  Use cases, DTOs, mappers
│  │  ┌─────────────────────────────────┐ │  │
│  │  │           domain/              │ │  │  Entities, value objects, rules
│  │  └─────────────────────────────────┘ │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
          ↑ also implemented by ↑
┌─────────────────────────────────────────────┐
│            infrastructure/                  │  DB, HTTP clients, adapters
└─────────────────────────────────────────────┘
```

### ① `domain/` — The Heart

Contains **pure business logic** with zero external dependencies.

| What lives here | Example |
|---|---|
| **Entities** | `Event` — has identity, protects its own invariants |
| **Value Objects** | `EventId`, `DateRange` — immutable, equality-by-value |
| **Domain Services** | `EventConflictService` — logic spanning multiple entities |
| **Repository Interfaces** | `IEventRepository` — describes *what*, not *how* |
| **Domain Errors** | `DomainError`, `EventNotFoundError` |

> **Rule:** `domain/` imports **nothing** from outside itself — no ORMs, no HTTP types, no `process.env`.

---

### ② `application/` — Orchestration

Coordinates domain objects to fulfil use cases. Knows *what* to do, not *how*.

| What lives here | Example |
|---|---|
| **Use Cases** | `CreateEventUseCase.execute(dto)` |
| **DTOs** | `EventDTO`, `CreateEventDTO` |
| **Mappers** | `EventMapper.toDTO(event)` |
| **Port interfaces** | `IIdGenerator` |
| **Application Errors** | `NotFoundError`, `ConflictError` |

> **Rule:** May only import from `domain/`. No SQL, no HTTP, no SDK calls.

---

### ③ `infrastructure/` — I/O Implementations

All side-effects live here: databases, third-party SDKs, environment variables.

| What lives here | Example |
|---|---|
| **Repository impls** | `SQLiteEventRepository` implements `IEventRepository` |
| **DB client** | `DatabaseClient` wraps `better-sqlite3` |
| **Migrations** | `migrate.ts` + `*.sql` files |
| **Port adapters** | `UuidIdGenerator` implements `IIdGenerator` |
| **Config** | `env.ts` reads `process.env` |

> **Rule:** Implements interfaces from `domain/` or `application/`. Never imports from `interfaces/`.

---

### ④ `interfaces/` — Delivery Mechanisms

Translates external input (HTTP, CLI, etc.) into use-case calls and serialises results.

| What lives here | Example |
|---|---|
| **Controllers** | `EventController` — thin: validate → call use case → respond |
| **Routes** | `eventRoutes.ts` |
| **Middleware** | `errorHandler.ts`, `notFound.ts` |
| **App factory** | `app.ts` — assembles Express |

> **Rule:** Only imports from `application/`. No direct domain entity manipulation. No DB calls.

---

### Dependency Injection

All concrete dependencies are wired **exclusively in `src/index.ts`** (the composition root). This is the only file in the codebase that knows which concrete implementation backs each interface.

```
index.ts (composition root)
  └─ new DatabaseClient(...)
  └─ new SQLiteEventRepository(db)        ← infrastructure
  └─ new UuidIdGenerator()                ← infrastructure
  └─ new EventConflictService()           ← domain service
  └─ new CreateEventUseCase(repo, idGen, conflictSvc)  ← application
  └─ new EventController(useCases...)     ← interfaces
  └─ createApp({ eventController, ... })  ← interfaces
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/calendar-app.git
cd calendar-app

# Install all workspace dependencies
npm install
```

### Configuration

```bash
# Copy the example env file and edit as needed
cp packages/server/.env.example packages/server/.env
```

Key variables (see [Environment Variables](#environment-variables)):

```
PORT=3001
DATABASE_PATH=./data/calendar.db
CORS_ORIGINS=http://localhost:5173
```

### Run in Development

```bash
# Start both server (port 3001) and client (port 5173) concurrently
npm run dev
```

Or run them separately:

```bash
npm run dev --workspace=packages/server
npm run dev --workspace=packages/client
```

The client proxies `/api` requests to the server automatically (see `vite.config.ts`).

### Production Build

```bash
npm run build
# Server: packages/server/dist/
# Client: packages/client/dist/
```

Start the production server:

```bash
cd packages/server
node dist/index.js
```

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start server + client in development mode |
| `npm run build` | Compile TypeScript and build client bundle |
| `npm run test` | Run all tests across both packages |
| `npm run lint` | Lint all TypeScript files |
| `npm run format` | Format all files with Prettier |
| `npm run typecheck` | Type-check without emitting |
| `npm run migrate` (server) | Apply pending SQL migrations |

---

## API Reference

Base URL: `http://localhost:3001/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events` | List all events |
| `GET` | `/events/range?startAt=&endAt=` | Events within a date range |
| `GET` | `/events/:id` | Get a single event |
| `POST` | `/events` | Create a new event |
| `PATCH` | `/events/:id` | Update an event (partial) |
| `DELETE` | `/events/:id` | Delete an event |
| `GET` | `/health` | Server health check |

### Example — Create an Event

```bash
curl -X POST http://localhost:3001/api/v1/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Standup",
    "startAt": "2024-08-01T09:00:00.000Z",
    "endAt":   "2024-08-01T09:30:00.000Z",
    "location": "Room A",
    "recurrence": "daily"
  }'
```

### Response Envelope

All responses follow the shape:

```json
{ "data": { ... } }
```

Errors:

```json
{ "error": "NOT_FOUND", "message": "Event with id \"...\" was not found." }
```

### HTTP Status Codes

| Code | Meaning |
|---|---|
| `200` | OK |
| `201` | Created |
| `400` | Validation error (bad input) |
| `404` | Resource not found |
| `409` | Conflict (overlapping event) |
| `422` | Domain rule violation |
| `500` | Unexpected server error |

---

## Environment Variables

All server env vars are read in `packages/server/src/infrastructure/config/env.ts`.

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` \| `production` \| `test` |
| `PORT` | `3001` | HTTP port |
| `HOST` | `localhost` | Bind address |
| `DATABASE_PATH` | `./data/calendar.db` | Path to SQLite file |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `LOG_LEVEL` | `dev` | Morgan log format |

---

## Testing

```bash
# All tests
npm run test

# Server tests only
npm run test --workspace=packages/server

# Client tests only
npm run test --workspace=packages/client

# With coverage
npm run test:coverage --workspace=packages/server
```

Tests are co-located with the source files they test (`*.test.ts` / `*.test.tsx`).

---

## Contributing

1. Follow the **Clean Architecture** dependency rules — check `CLAUDE.md` and `architecture.json` before adding imports.
2. Every use case = its own file with a single `execute(dto)` method.
3. No business logic in controllers; no SQL in use cases.
4. All new code must pass `npm run lint` and `npm run typecheck`.
5. Add tests for any domain logic or use case you introduce.
