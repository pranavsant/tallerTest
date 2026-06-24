/**
 * Client-side event model.
 *
 * Events are persisted in the browser (localStorage) — there is no server
 * round-trip. The model is intentionally simple: a required title and calendar
 * day, with optional start/end times and notes.
 */

/** A calendar event as stored and rendered. */
export interface CalendarEvent {
  id: string;
  title: string;
  /** Calendar day in `YYYY-MM-DD` (local) format. */
  date: string;
  /** Optional start time in `HH:mm` (24h) format. */
  startTime?: string;
  /** Optional end time in `HH:mm` (24h) format. */
  endTime?: string;
  /** Optional free-form description / notes. */
  description?: string;
  /** ISO-8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}

/** Fields a user supplies when creating an event. */
export interface CreateEventInput {
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  description?: string;
}

/** Fields a user may change when editing an event. */
export type UpdateEventInput = Partial<CreateEventInput>;
