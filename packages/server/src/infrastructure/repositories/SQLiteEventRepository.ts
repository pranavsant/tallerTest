/**
 * SQLiteEventRepository — infrastructure implementation of IEventRepository.
 *
 * Maps between SQLite row objects and domain Event entities.
 * All DB-specific concerns live here; domain layer is kept clean.
 */

import type Database from "better-sqlite3";
import { Event } from "../../domain/entities/Event";
import type { RecurrenceRule } from "../../domain/entities/Event";
import { EventId } from "../../domain/value-objects/EventId";
import { DateRange } from "../../domain/value-objects/DateRange";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import { EventNotFoundError } from "../../domain/errors/DomainError";

// ── Row shape returned by SQLite ──────────────────────────────────────────────

interface EventRow {
  id: string;
  title: string;
  description: string;
  start_at: string;
  end_at: string;
  location: string;
  recurrence: string;
  created_at: string;
  updated_at: string;
}

// ── Repository ────────────────────────────────────────────────────────────────

export class SQLiteEventRepository implements IEventRepository {
  constructor(private readonly db: Database.Database) {}

  // ── IEventRepository ────────────────────────────────────────────────────

  async save(event: Event): Promise<void> {
    const stmt = this.db.prepare<EventRow>(`
      INSERT INTO events
        (id, title, description, start_at, end_at, location, recurrence, created_at, updated_at)
      VALUES
        (@id, @title, @description, @start_at, @end_at, @location, @recurrence, @created_at, @updated_at)
    `);

    stmt.run(this.toRow(event));
  }

  async findById(id: EventId): Promise<Event | null> {
    const stmt = this.db.prepare<[string], EventRow>(
      "SELECT * FROM events WHERE id = ?"
    );
    const row = stmt.get(id.value);
    return row ? this.toDomain(row) : null;
  }

  async findByDateRange(range: DateRange): Promise<Event[]> {
    // Overlapping condition: existing.start <= range.end AND existing.end >= range.start
    const stmt = this.db.prepare<[string, string], EventRow>(`
      SELECT * FROM events
      WHERE start_at <= ? AND end_at >= ?
      ORDER BY start_at ASC
    `);

    const rows = stmt.all(
      range.end.toISOString(),
      range.start.toISOString()
    );

    return rows.map((r) => this.toDomain(r));
  }

  async findAll(): Promise<Event[]> {
    const stmt = this.db.prepare<[], EventRow>(
      "SELECT * FROM events ORDER BY start_at ASC"
    );
    return stmt.all().map((r) => this.toDomain(r));
  }

  async update(event: Event): Promise<void> {
    const stmt = this.db.prepare(`
      UPDATE events
      SET title       = @title,
          description = @description,
          start_at    = @start_at,
          end_at      = @end_at,
          location    = @location,
          recurrence  = @recurrence,
          updated_at  = @updated_at
      WHERE id = @id
    `);

    const result = stmt.run(this.toRow(event));

    if (result.changes === 0) {
      throw new EventNotFoundError(event.id.value);
    }
  }

  async delete(id: EventId): Promise<void> {
    const stmt = this.db.prepare("DELETE FROM events WHERE id = ?");
    const result = stmt.run(id.value);

    if (result.changes === 0) {
      throw new EventNotFoundError(id.value);
    }
  }

  // ── Private helpers ──────────────────────────────────────────────────────

  private toRow(event: Event): EventRow {
    return {
      id: event.id.value,
      title: event.title,
      description: event.description,
      start_at: event.dateRange.start.toISOString(),
      end_at: event.dateRange.end.toISOString(),
      location: event.location,
      recurrence: event.recurrence,
      created_at: event.createdAt.toISOString(),
      updated_at: event.updatedAt.toISOString(),
    };
  }

  private toDomain(row: EventRow): Event {
    return Event.create({
      id: EventId.from(row.id),
      title: row.title,
      description: row.description,
      dateRange: DateRange.create(new Date(row.start_at), new Date(row.end_at)),
      location: row.location,
      recurrence: row.recurrence as RecurrenceRule,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }
}
