/**
 * EventConflictService — Domain Service.
 *
 * Logic that spans multiple Event entities (cannot live on a single entity).
 * Detects scheduling conflicts between a candidate event and a list of
 * existing events.
 *
 * No third-party dependencies. No I/O.
 */

import type { Event } from "../entities/Event";
import type { DateRange } from "../value-objects/DateRange";

export interface ConflictResult {
  hasConflict: boolean;
  conflictingEventIds: string[];
}

export class EventConflictService {
  /**
   * Check whether a proposed date range conflicts with any existing events.
   *
   * @param proposedRange  — the date range to test
   * @param existingEvents — list of events already stored (excludes the
   *                         event being updated, if any)
   */
  checkForConflicts(
    proposedRange: DateRange,
    existingEvents: Event[]
  ): ConflictResult {
    const conflictingEventIds = existingEvents
      .filter((event) => event.dateRange.overlapsWith(proposedRange))
      .map((event) => event.id.value);

    return {
      hasConflict: conflictingEventIds.length > 0,
      conflictingEventIds,
    };
  }

  /**
   * Return only the events from a list that overlap with a given range.
   */
  filterOverlapping(range: DateRange, events: Event[]): Event[] {
    return events.filter((event) => event.dateRange.overlapsWith(range));
  }
}
