/**
 * EventController — HTTP adapter for event-related use cases.
 *
 * Responsibilities (only these):
 *   1. Parse & validate HTTP input with Zod
 *   2. Call the appropriate use case
 *   3. Serialize the use case result into an HTTP response
 *
 * No business logic. No direct domain manipulation. No DB calls.
 */

import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import type { CreateEventUseCase } from "../../../application/use-cases/CreateEventUseCase";
import type { GetEventUseCase } from "../../../application/use-cases/GetEventUseCase";
import type { GetEventsByRangeUseCase } from "../../../application/use-cases/GetEventsByRangeUseCase";
import type { UpdateEventUseCase } from "../../../application/use-cases/UpdateEventUseCase";
import type { DeleteEventUseCase } from "../../../application/use-cases/DeleteEventUseCase";
import type { ListEventsUseCase } from "../../../application/use-cases/ListEventsUseCase";

// ── Input schemas (interface-layer validation only) ──────────────────────────

const recurrenceEnum = z.enum(["none", "daily", "weekly", "monthly", "yearly"]);

const createEventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  startAt: z.string().datetime({ message: "startAt must be an ISO-8601 datetime" }),
  endAt: z.string().datetime({ message: "endAt must be an ISO-8601 datetime" }),
  location: z.string().max(300).optional(),
  recurrence: recurrenceEnum.optional(),
});

const updateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  location: z.string().max(300).optional(),
  recurrence: recurrenceEnum.optional(),
});

const rangeQuerySchema = z.object({
  startAt: z.string().datetime({ message: "startAt must be an ISO-8601 datetime" }),
  endAt: z.string().datetime({ message: "endAt must be an ISO-8601 datetime" }),
});

// ── Controller ────────────────────────────────────────────────────────────────

export class EventController {
  constructor(
    private readonly createEventUseCase: CreateEventUseCase,
    private readonly getEventUseCase: GetEventUseCase,
    private readonly getEventsByRangeUseCase: GetEventsByRangeUseCase,
    private readonly updateEventUseCase: UpdateEventUseCase,
    private readonly deleteEventUseCase: DeleteEventUseCase,
    private readonly listEventsUseCase: ListEventsUseCase
  ) {}

  /** GET /events */
  listEvents = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const events = await this.listEventsUseCase.execute();
      res.status(200).json({ data: events });
    } catch (err) {
      next(err);
    }
  };

  /** GET /events/range?startAt=...&endAt=... */
  getEventsByRange = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const parsed = rangeQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid query parameters", details: parsed.error.flatten() });
        return;
      }

      const events = await this.getEventsByRangeUseCase.execute(parsed.data);
      res.status(200).json({ data: events });
    } catch (err) {
      next(err);
    }
  };

  /** GET /events/:id */
  getEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const event = await this.getEventUseCase.execute({ id: req.params["id"] ?? "" });
      res.status(200).json({ data: event });
    } catch (err) {
      next(err);
    }
  };

  /** POST /events */
  createEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const parsed = createEventSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
        return;
      }

      const event = await this.createEventUseCase.execute(parsed.data);
      res.status(201).json({ data: event });
    } catch (err) {
      next(err);
    }
  };

  /** PATCH /events/:id */
  updateEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const parsed = updateEventSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
        return;
      }

      const event = await this.updateEventUseCase.execute({
        id: req.params["id"] ?? "",
        ...parsed.data,
      });
      res.status(200).json({ data: event });
    } catch (err) {
      next(err);
    }
  };

  /** DELETE /events/:id */
  deleteEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.deleteEventUseCase.execute({ id: req.params["id"] ?? "" });
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  };
}
