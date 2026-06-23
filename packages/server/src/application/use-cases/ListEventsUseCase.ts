/**
 * ListEventsUseCase — retrieves every event (no filters).
 *
 * Prefer GetEventsByRangeUseCase for large datasets.
 */

import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { EventDTO } from "../dtos/EventDTO";
import { EventMapper } from "../mappers/EventMapper";

export class ListEventsUseCase {
  constructor(private readonly eventRepository: IEventRepository) {}

  async execute(): Promise<EventDTO[]> {
    const events = await this.eventRepository.findAll();
    return EventMapper.toDTOList(events);
  }
}
