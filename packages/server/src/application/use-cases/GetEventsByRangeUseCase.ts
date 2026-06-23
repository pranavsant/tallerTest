/**
 * GetEventsByRangeUseCase — retrieves all events within a date range.
 */

import { DateRange } from "../../domain/value-objects/DateRange";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { GetEventsByRangeDTO, EventDTO } from "../dtos/EventDTO";
import { EventMapper } from "../mappers/EventMapper";
import { ValidationError } from "../errors/ApplicationError";

export class GetEventsByRangeUseCase {
  constructor(private readonly eventRepository: IEventRepository) {}

  async execute(dto: GetEventsByRangeDTO): Promise<EventDTO[]> {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    if (isNaN(startAt.getTime())) {
      throw new ValidationError("Invalid startAt date.", { startAt: dto.startAt });
    }
    if (isNaN(endAt.getTime())) {
      throw new ValidationError("Invalid endAt date.", { endAt: dto.endAt });
    }

    const dateRange = DateRange.create(startAt, endAt);
    const events = await this.eventRepository.findByDateRange(dateRange);

    return EventMapper.toDTOList(events);
  }
}
