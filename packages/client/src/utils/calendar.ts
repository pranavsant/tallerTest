/**
 * Pure date helpers for building the month grid and grouping events by day.
 * All dates are treated in the user's local timezone.
 */

import type { CalendarEvent } from "../types/event.types";

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Format a Date as a local `YYYY-MM-DD` key. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parse a `YYYY-MM-DD` key into a local Date (midnight). */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

/**
 * Build the 6-week (42 cell) grid for the month containing `monthAnchor`.
 * The grid always starts on the Sunday on/before the 1st, so weekday columns
 * line up across months.
 */
export function buildMonthGrid(monthAnchor: Date): Date[] {
  const firstOfMonth = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());

  const cells: Date[] = [];
  for (let i = 0; i < 42; i += 1) {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    cells.push(day);
  }
  return cells;
}

/** Group events by their `date` key for O(1) lookup per day cell. */
export function groupEventsByDate(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const bucket = map.get(event.date);
    if (bucket) {
      bucket.push(event);
    } else {
      map.set(event.date, [event]);
    }
  }
  return map;
}

/** Human-readable time range, e.g. "09:00 – 10:00", "09:00", or "All day". */
export function formatTimeRange(event: CalendarEvent): string {
  if (!event.startTime && !event.endTime) return "All day";
  if (event.startTime && event.endTime) {
    return `${event.startTime} – ${event.endTime}`;
  }
  return event.startTime ?? event.endTime ?? "All day";
}
