/**
 * DateRange — Value Object representing an event's temporal span.
 *
 * Enforces the invariant that start must be before (or equal to) end.
 * Immutable; equality is by value.
 */

import { DomainError } from "../errors/DomainError";

export class DateRange {
  private readonly _start: Date;
  private readonly _end: Date;

  private constructor(start: Date, end: Date) {
    this._start = start;
    this._end = end;
  }

  static create(start: Date, end: Date): DateRange {
    if (isNaN(start.getTime())) {
      throw new DomainError("DateRange start is not a valid date.");
    }
    if (isNaN(end.getTime())) {
      throw new DomainError("DateRange end is not a valid date.");
    }
    if (start > end) {
      throw new DomainError(
        "DateRange start must be before or equal to end."
      );
    }
    return new DateRange(new Date(start), new Date(end));
  }

  /** An all-day event spans midnight to midnight (same calendar day). */
  static createAllDay(date: Date): DateRange {
    if (isNaN(date.getTime())) {
      throw new DomainError("All-day DateRange date is not valid.");
    }
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return new DateRange(start, end);
  }

  /** Returns true when this range overlaps with another (inclusive). */
  overlapsWith(other: DateRange): boolean {
    return this._start <= other._end && this._end >= other._start;
  }

  /** Returns duration in milliseconds. */
  durationMs(): number {
    return this._end.getTime() - this._start.getTime();
  }

  /** True when start and end are on the same calendar day and span the full day. */
  isAllDay(): boolean {
    const sameDay =
      this._start.getFullYear() === this._end.getFullYear() &&
      this._start.getMonth() === this._end.getMonth() &&
      this._start.getDate() === this._end.getDate();

    return (
      sameDay &&
      this._start.getHours() === 0 &&
      this._start.getMinutes() === 0 &&
      this._end.getHours() === 23 &&
      this._end.getMinutes() === 59
    );
  }

  equals(other: DateRange): boolean {
    return (
      this._start.getTime() === other._start.getTime() &&
      this._end.getTime() === other._end.getTime()
    );
  }

  get start(): Date {
    return new Date(this._start);
  }

  get end(): Date {
    return new Date(this._end);
  }
}
