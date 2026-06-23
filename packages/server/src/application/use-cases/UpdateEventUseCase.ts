/**
 * UpdateEventUseCase — applies partial updates to an existing event.
 */

import { EventId } from "../../domain/value-objects/EventId";
import { DateRange } from "../../domain/value-objects/DateRange";
import { EventConflictService } from "../../domain/services/EventConflictService";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { UpdateEventDTO, EventDTO } from "../dtos/EventDTO";
import { EventMapper } from "../mappers/EventMapper";
import { ConflictError, NotFoundError, ValidationError } from "../errors/ApplicationError";

export class UpdateEventUseCase {
  constructor(
    private readonly eventRepository: IEventRepository,
    private readonly conflictService: EventConflictService
  ) {}

  async execute(dto: UpdateEventDTO): Promise<EventDTO> {
    const eventId = EventId.from(dto.id);
    const event = await this.eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError("Event", dto.id);
    }

    // Apply field updates only when provided
    if (dto.title !== undefined) {
      event.updateTitle(dto.title);
    }

    if (dto.description !== undefined) {
      event.updateDescription(dto.description);
    }

    if (dto.location !== undefined) {
      event.updateLocation(dto.location);
    }

    if (dto.recurrence !== undefined) {
      event.updateRecurrence(dto.recurrence);
    }

    // Date range update: both fields must be supplied together
    if (dto.startAt !== undefined || dto.endAt !== undefined) {
      const rawStart = dto.startAt ?? event.dateRange.start.toISOString();
      const rawEnd = dto.endAt ?? event.dateRange.end.toISOString();

      const startAt = new Date(rawStart);
      const endAt = new Date(rawEnd);

      if (isNaN(startAt.getTime())) {
        throw new ValidationError("Invalid startAt date.", { startAt: rawStart });
      }
      if (isNaN(endAt.getTime())) {
        throw new ValidationError("Invalid endAt date.", { endAt: rawEnd });
      }

      const newDateRange = DateRange.create(startAt, endAt);

      // Conflict check — exclude the event being updated
      const existingEvents = await this.eventRepository.findByDateRange(newDateRange);
      const othersEvents = existingEvents.filter((e) => !e.id.equals(eventId));
      const conflict = this.conflictService.checkForConflicts(newDateRange, othersEvents);

      if (conflict.hasConflict) {
        throw new ConflictError(
          "The updated date range conflicts with one or more existing events.",
          conflict.conflictingEventIds
        );
      }

      event.updateDateRange(newDateRange);
    }

    await this.eventRepository.update(event);

    return EventMapper.toDTO(event);
  }
}
