/**
 * eventsApi — data-access facade for calendar events.
 *
 * Persistence is entirely client-side (localStorage via `eventsStore`). The
 * functions are async so that React Query's query/mutation model works
 * unchanged, and so the backing store could later be swapped for a real API
 * without touching the hooks or components.
 */

import { eventsStore } from "../storage/eventsStore";
import type {
  CalendarEvent,
  CreateEventInput,
  UpdateEventInput,
} from "../types/event.types";

export const eventsApi = {
  listAll: (): Promise<CalendarEvent[]> => Promise.resolve(eventsStore.list()),

  getById: (id: string): Promise<CalendarEvent> => {
    const event = eventsStore.getById(id);
    return event
      ? Promise.resolve(event)
      : Promise.reject(new Error(`Event "${id}" was not found.`));
  },

  create: (input: CreateEventInput): Promise<CalendarEvent> =>
    Promise.resolve(eventsStore.create(input)),

  update: (id: string, input: UpdateEventInput): Promise<CalendarEvent> =>
    Promise.resolve(eventsStore.update(id, input)),

  delete: (id: string): Promise<{ deleted: boolean; id: string }> => {
    eventsStore.remove(id);
    return Promise.resolve({ deleted: true, id });
  },
};
