/**
 * IEventRepository — domain repository interface.
 *
 * Describes WHAT persistence operations exist; never HOW they are done.
 * Implementations live in infrastructure/.
 */

import type { Event } from "../entities/Event";
import type { EventId } from "../value-objects/EventId";
import type { DateRange } from "../value-objects/DateRange";

export interface IEventRepository {
  /** Persist a new event. Throws if an event with the same id already exists. */
  save(event: Event): Promise<void>;

  /** Retrieve a single event by id. Returns null when not found. */
  findById(id: EventId): Promise<Event | null>;

  /** Retrieve all events whose date range intersects with the given range. */
  findByDateRange(range: DateRange): Promise<Event[]>;

  /** Retrieve every stored event (use sparingly — prefer ranged queries). */
  findAll(): Promise<Event[]>;

  /** Persist changes to an existing event. Throws if not found. */
  update(event: Event): Promise<void>;

  /** Remove an event permanently. Throws if not found. */
  delete(id: EventId): Promise<void>;
}
