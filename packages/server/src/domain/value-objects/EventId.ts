/**
 * EventId — Value Object wrapping a UUID string.
 *
 * Equality is by value. Immutable after construction.
 * No third-party libraries — the raw UUID string is passed in by the
 * infrastructure/application layers that own ID generation.
 */

import { DomainError } from "../errors/DomainError";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class EventId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static from(value: string): EventId {
    if (!UUID_REGEX.test(value)) {
      throw new DomainError(`"${value}" is not a valid EventId (UUID v4).`);
    }
    return new EventId(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: EventId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
