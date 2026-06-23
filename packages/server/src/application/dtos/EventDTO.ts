/**
 * EventDTO — Data Transfer Objects for the Event resource.
 *
 * These are plain data shapes that cross the application boundary.
 * They contain NO domain logic and NO framework types.
 */

import type { RecurrenceRule } from "../../domain/entities/Event";

// ── Response DTOs (use case output) ─────────────────────────────────────────

export interface EventDTO {
  id: string;
  title: string;
  description: string;
  startAt: string; // ISO-8601
  endAt: string;   // ISO-8601
  location: string;
  recurrence: RecurrenceRule;
  isAllDay: boolean;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

// ── Request DTOs (use case input) ────────────────────────────────────────────

export interface CreateEventDTO {
  title: string;
  description?: string;
  startAt: string; // ISO-8601
  endAt: string;   // ISO-8601
  location?: string;
  recurrence?: RecurrenceRule;
}

export interface UpdateEventDTO {
  id: string;
  title?: string;
  description?: string;
  startAt?: string; // ISO-8601
  endAt?: string;   // ISO-8601
  location?: string;
  recurrence?: RecurrenceRule;
}

export interface GetEventDTO {
  id: string;
}

export interface DeleteEventDTO {
  id: string;
}

export interface GetEventsByRangeDTO {
  startAt: string; // ISO-8601
  endAt: string;   // ISO-8601
}
