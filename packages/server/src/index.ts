/**
 * index.ts — server entry point & composition root.
 *
 * This is the ONLY place in the entire codebase where concrete
 * infrastructure implementations are instantiated and wired together.
 *
 * Dependency injection order:
 *   Infrastructure → Application (use cases) → Interfaces (controller)
 */

import { env } from "./infrastructure/config/env";
import { DatabaseClient } from "./infrastructure/database/DatabaseClient";
import { runMigrations } from "./infrastructure/database/migrate";
import { SQLiteEventRepository } from "./infrastructure/repositories/SQLiteEventRepository";
import { UuidIdGenerator } from "./infrastructure/adapters/UuidIdGenerator";
import { EventConflictService } from "./domain/services/EventConflictService";
import { CreateEventUseCase } from "./application/use-cases/CreateEventUseCase";
import { GetEventUseCase } from "./application/use-cases/GetEventUseCase";
import { GetEventsByRangeUseCase } from "./application/use-cases/GetEventsByRangeUseCase";
import { UpdateEventUseCase } from "./application/use-cases/UpdateEventUseCase";
import { DeleteEventUseCase } from "./application/use-cases/DeleteEventUseCase";
import { ListEventsUseCase } from "./application/use-cases/ListEventsUseCase";
import { EventController } from "./interfaces/http/controllers/EventController";
import { createApp } from "./interfaces/http/app";

async function main(): Promise<void> {
  // ── 1. Infrastructure ──────────────────────────────────────────────────
  const dbClient = new DatabaseClient(env.databasePath);
  runMigrations(dbClient.connection);

  const eventRepository = new SQLiteEventRepository(dbClient.connection);
  const idGenerator = new UuidIdGenerator();

  // ── 2. Domain services ─────────────────────────────────────────────────
  const conflictService = new EventConflictService();

  // ── 3. Use cases ───────────────────────────────────────────────────────
  const createEventUseCase = new CreateEventUseCase(
    eventRepository,
    idGenerator,
    conflictService
  );
  const getEventUseCase = new GetEventUseCase(eventRepository);
  const getEventsByRangeUseCase = new GetEventsByRangeUseCase(eventRepository);
  const updateEventUseCase = new UpdateEventUseCase(eventRepository, conflictService);
  const deleteEventUseCase = new DeleteEventUseCase(eventRepository);
  const listEventsUseCase = new ListEventsUseCase(eventRepository);

  // ── 4. Controller ──────────────────────────────────────────────────────
  const eventController = new EventController(
    createEventUseCase,
    getEventUseCase,
    getEventsByRangeUseCase,
    updateEventUseCase,
    deleteEventUseCase,
    listEventsUseCase
  );

  // ── 5. Express app ─────────────────────────────────────────────────────
  const app = createApp({
    eventController,
    corsOrigins: env.corsOrigins,
    logLevel: env.logLevel,
  });

  const server = app.listen(env.port, env.host, () => {
    console.warn(
      `[server] Calendar App API running at http://${env.host}:${env.port}`
    );
    console.warn(`[server] Environment: ${env.nodeEnv}`);
  });

  // ── 6. Graceful shutdown ───────────────────────────────────────────────
  const shutdown = (): void => {
    console.warn("\n[server] Shutting down gracefully…");
    server.close(() => {
      dbClient.close();
      console.warn("[server] Database closed. Bye!");
      process.exit(0);
    });
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((err) => {
  console.error("[server] Fatal startup error:", err);
  process.exit(1);
});
