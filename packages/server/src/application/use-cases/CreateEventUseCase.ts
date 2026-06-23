/**
 * CreateEventUseCase — creates a new calendar event.
 *
 * Orchestrates: ID generation → entity construction → conflict check → persist.
 * Returns an EventDTO; never exposes the domain entity to callers.
 */

import { Event } from "../../domain/entities/Event";
import { EventId } from "../../domain/value-objects/EventId";
import { DateRange } from "../../domain/value-objects/DateRange";
import { EventConflictService } from "../../domain/services/EventConflictService";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { IIdGenerator } from "../ports/IIdGenerator";
import type { CreateEventDTO, EventDTO } from "../dtos/EventDTO";
import { EventMapper } from "../mappers/EventMapper";
import { ConflictError, ValidationError } from "../errors/ApplicationError";

export class CreateEventUseCase {
  constructor(
    private readonly eventRepository: IEventRepository,
    private readonly idGenerator: IIdGenerator,
    private readonly conflictService: EventConflictService
  ) {}

  async execute(dto: CreateEventDTO): Promise<EventDTO> {
    // Parse and validate dates (returns user-friendly errors via ApplicationError)
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    if (isNaN(startAt.getTime())) {
      throw new ValidationError("Invalid startAt date.", { startAt: dto.startAt });
    }
    if (isNaN(endAt.getTime())) {
      throw new ValidationError("Invalid endAt date.", { endAt: dto.endAt });
    }

    // Build value objects — DomainError thrown if invariants are violated
    const dateRange = DateRange.create(startAt, endAt);

    // Check for scheduling conflicts
    const existingEvents = await this.eventRepository.findByDateRange(dateRange);
    const conflict = this.conflictService.checkForConflicts(dateRange, existingEvents);

    if (conflict.hasConflict) {
      throw new ConflictError(
        "The event conflicts with one or more existing events.",
        conflict.conflictingEventIds
      );
    }

    // Create the aggregate
    const event = Event.create({
      id: EventId.from(this.idGenerator.generate()),
      title: dto.title,
      description: dto.description,
      dateRange,
      location: dto.location,
      recurrence: dto.recurrence,
    });

    await this.eventRepository.save(event);

    return EventMapper.toDTO(event);
  }
}
