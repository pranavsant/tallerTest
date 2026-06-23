/**
 * app.ts — Express application factory.
 *
 * Accepts pre-built use cases / controller (dependency injection from main).
 * Keeping this separate from index.ts makes it straightforward to test.
 */

import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import type { EventController } from "./controllers/EventController";
import { createEventRouter } from "./routes/eventRoutes";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";

interface AppDependencies {
  eventController: EventController;
  corsOrigins: string[];
  logLevel: string;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  // ── Security & parsing middleware ──────────────────────────────────────
  app.use(helmet());
  app.use(
    cors({
      origin: deps.corsOrigins,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan(deps.logLevel));

  // ── Health check ───────────────────────────────────────────────────────
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── API routes ─────────────────────────────────────────────────────────
  app.use("/api/v1/events", createEventRouter(deps.eventController));

  // ── Error handling (must be last) ──────────────────────────────────────
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
