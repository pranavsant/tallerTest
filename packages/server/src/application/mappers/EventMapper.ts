/**
 * EventMapper — translates between domain entities and DTOs.
 *
 * Lives in application because it knows both the domain entity shape
 * and the DTO contract. Never exposes raw domain objects outside use cases.
 */

import type { Event } from "../../domain/entities/Event";
import type { EventDTO } from "../dtos/EventDTO";

export class EventMapper {
  static toDTO(event: Event): EventDTO {
    return {
      id: event.id.value,
      title: event.title,
      description: event.description,
      startAt: event.dateRange.start.toISOString(),
      endAt: event.dateRange.end.toISOString(),
      location: event.location,
      recurrence: event.recurrence,
      isAllDay: event.isAllDay(),
      createdAt: event.createdAt.toISOString(),
      updatedAt: event.updatedAt.toISOString(),
    };
  }

  static toDTOList(events: Event[]): EventDTO[] {
    return events.map(EventMapper.toDTO);
  }
}
