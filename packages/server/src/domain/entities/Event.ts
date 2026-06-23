/**
 * Event — core domain entity for a calendar event.
 *
 * Protects its own invariants; all validation lives here.
 * No third-party dependencies allowed in this layer.
 */

import { EventId } from "../value-objects/EventId";
import { DateRange } from "../value-objects/DateRange";
import { DomainError } from "../errors/DomainError";

export type RecurrenceRule = "none" | "daily" | "weekly" | "monthly" | "yearly";

export interface EventProps {
  id: EventId;
  title: string;
  description: string;
  dateRange: DateRange;
  location: string;
  recurrence: RecurrenceRule;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEventProps {
  id: EventId;
  title: string;
  description?: string;
  dateRange: DateRange;
  location?: string;
  recurrence?: RecurrenceRule;
  createdAt?: Date;
  updatedAt?: Date;
}

const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;
const LOCATION_MAX_LENGTH = 300;

export class Event {
  private readonly _id: EventId;
  private _title: string;
  private _description: string;
  private _dateRange: DateRange;
  private _location: string;
  private _recurrence: RecurrenceRule;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: EventProps) {
    this._id = props.id;
    this._title = props.title;
    this._description = props.description;
    this._dateRange = props.dateRange;
    this._location = props.location;
    this._recurrence = props.recurrence;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ── Factory ──────────────────────────────────────────────────────────────

  static create(props: CreateEventProps): Event {
    const title = Event.validateTitle(props.title);
    const description = Event.validateDescription(props.description ?? "");
    const location = Event.validateLocation(props.location ?? "");
    const recurrence: RecurrenceRule = props.recurrence ?? "none";
    const now = new Date();

    return new Event({
      id: props.id,
      title,
      description,
      dateRange: props.dateRange,
      location,
      recurrence,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  // ── Mutation methods ─────────────────────────────────────────────────────

  updateTitle(title: string): void {
    this._title = Event.validateTitle(title);
    this._updatedAt = new Date();
  }

  updateDescription(description: string): void {
    this._description = Event.validateDescription(description);
    this._updatedAt = new Date();
  }

  updateDateRange(dateRange: DateRange): void {
    this._dateRange = dateRange;
    this._updatedAt = new Date();
  }

  updateLocation(location: string): void {
    this._location = Event.validateLocation(location);
    this._updatedAt = new Date();
  }

  updateRecurrence(recurrence: RecurrenceRule): void {
    this._recurrence = recurrence;
    this._updatedAt = new Date();
  }

  // ── Queries ──────────────────────────────────────────────────────────────

  isAllDay(): boolean {
    return this._dateRange.isAllDay();
  }

  overlapsWith(other: Event): boolean {
    return this._dateRange.overlapsWith(other._dateRange);
  }

  // ── Accessors ────────────────────────────────────────────────────────────

  get id(): EventId {
    return this._id;
  }

  get title(): string {
    return this._title;
  }

  get description(): string {
    return this._description;
  }

  get dateRange(): DateRange {
    return this._dateRange;
  }

  get location(): string {
    return this._location;
  }

  get recurrence(): RecurrenceRule {
    return this._recurrence;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // ── Private validators ───────────────────────────────────────────────────

  private static validateTitle(title: string): string {
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      throw new DomainError("Event title must not be empty.");
    }
    if (trimmed.length > TITLE_MAX_LENGTH) {
      throw new DomainError(
        `Event title must not exceed ${TITLE_MAX_LENGTH} characters.`
      );
    }
    return trimmed;
  }

  private static validateDescription(description: string): string {
    if (description.length > DESCRIPTION_MAX_LENGTH) {
      throw new DomainError(
        `Event description must not exceed ${DESCRIPTION_MAX_LENGTH} characters.`
      );
    }
    return description;
  }

  private static validateLocation(location: string): string {
    if (location.length > LOCATION_MAX_LENGTH) {
      throw new DomainError(
        `Event location must not exceed ${LOCATION_MAX_LENGTH} characters.`
      );
    }
    return location;
  }
}
