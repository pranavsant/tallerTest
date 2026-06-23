/**
 * Client-side type definitions that mirror the server DTOs.
 * Kept in sync manually (or via a shared package in a larger monorepo).
 */

export type RecurrenceRule = "none" | "daily" | "weekly" | "monthly" | "yearly";

export interface EventDTO {
  id: string;
  title: string;
  description: string;
  startAt: string;   // ISO-8601
  endAt: string;     // ISO-8601
  location: string;
  recurrence: RecurrenceRule;
  isAllDay: boolean;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

export interface CreateEventDTO {
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  location?: string;
  recurrence?: RecurrenceRule;
}

export interface UpdateEventDTO {
  title?: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  location?: string;
  recurrence?: RecurrenceRule;
}
