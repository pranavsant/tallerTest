/**
 * GetEventUseCase — retrieves a single event by its ID.
 */

import { EventId } from "../../domain/value-objects/EventId";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { GetEventDTO, EventDTO } from "../dtos/EventDTO";
import { EventMapper } from "../mappers/EventMapper";
import { NotFoundError } from "../errors/ApplicationError";

export class GetEventUseCase {
  constructor(private readonly eventRepository: IEventRepository) {}

  async execute(dto: GetEventDTO): Promise<EventDTO> {
    const eventId = EventId.from(dto.id);
    const event = await this.eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError("Event", dto.id);
    }

    return EventMapper.toDTO(event);
  }
}
