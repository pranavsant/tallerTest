/**
 * eventsStore — localStorage-backed persistence for calendar events.
 *
 * This is the single source of truth for event data on the client. It owns
 * (de)serialisation, id generation and basic integrity, so the rest of the app
 * never touches `localStorage` directly.
 */

import type {
  CalendarEvent,
  CreateEventInput,
  UpdateEventInput,
} from "../types/event.types";

const STORAGE_KEY = "calendar-app:events";

function nowIso(): string {
  return new Date().toISOString();
}

function generateId(): string {
  // crypto.randomUUID is available in all modern browsers; fall back to a
  // timestamp-based id for non-secure or older contexts.
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `evt_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/**
 * Build a clean CalendarEvent, omitting empty/undefined optional fields so the
 * stored object never carries `undefined` values (which `exactOptionalPropertyTypes`
 * forbids and JSON drops anyway).
 */
function compact(event: {
  id: string;
  title: string;
  date: string;
  startTime?: string | undefined;
  endTime?: string | undefined;
  description?: string | undefined;
  createdAt: string;
  updatedAt: string;
}): CalendarEvent {
  const result: CalendarEvent = {
    id: event.id,
    title: event.title,
    date: event.date,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
  if (event.startTime) result.startTime = event.startTime;
  if (event.endTime) result.endTime = event.endTime;
  if (event.description) result.description = event.description;
  return result;
}

function isCalendarEvent(value: unknown): value is CalendarEvent {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    typeof v.date === "string" &&
    typeof v.createdAt === "string" &&
    typeof v.updatedAt === "string"
  );
}

function readAll(): CalendarEvent[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // localStorage unavailable (e.g. privacy mode) — behave as empty.
    return [];
  }
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCalendarEvent).map(compact);
  } catch {
    return [];
  }
}

function writeAll(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events.map(compact)));
  } catch {
    // Storage full or unavailable — surface to caller so the UI can react.
    throw new Error("Unable to save events: browser storage is unavailable.");
  }
}

export const eventsStore = {
  list(): CalendarEvent[] {
    return readAll().sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const at = a.startTime ?? "";
      const bt = b.startTime ?? "";
      if (at !== bt) return at < bt ? -1 : 1;
      return a.title.localeCompare(b.title);
    });
  },

  getById(id: string): CalendarEvent | undefined {
    return readAll().find((e) => e.id === id);
  },

  create(input: CreateEventInput): CalendarEvent {
    const timestamp = nowIso();
    const event = compact({
      id: generateId(),
      title: input.title.trim(),
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      description: input.description?.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    writeAll([...readAll(), event]);
    return event;
  },

  update(id: string, input: UpdateEventInput): CalendarEvent {
    const events = readAll();
    const index = events.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new Error(`Event "${id}" was not found.`);
    }
    const existing = events[index] as CalendarEvent;
    const merged = compact({
      ...existing,
      ...input,
      title: (input.title ?? existing.title).trim(),
      description:
        input.description !== undefined ? input.description.trim() : existing.description,
      updatedAt: nowIso(),
    });
    events[index] = merged;
    writeAll(events);
    return merged;
  },

  remove(id: string): void {
    const events = readAll();
    const next = events.filter((e) => e.id !== id);
    if (next.length !== events.length) {
      writeAll(next);
    }
  },

  /** Test helper: wipe all stored events. */
  _clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  },
};
