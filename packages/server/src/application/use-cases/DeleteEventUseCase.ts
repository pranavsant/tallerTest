/**
 * DeleteEventUseCase — permanently removes an event by ID.
 */

import { EventId } from "../../domain/value-objects/EventId";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { DeleteEventDTO } from "../dtos/EventDTO";
import { NotFoundError } from "../errors/ApplicationError";

export interface DeleteEventResult {
  deleted: boolean;
  id: string;
}

export class DeleteEventUseCase {
  constructor(private readonly eventRepository: IEventRepository) {}

  async execute(dto: DeleteEventDTO): Promise<DeleteEventResult> {
    const eventId = EventId.from(dto.id);
    const event = await this.eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError("Event", dto.id);
    }

    await this.eventRepository.delete(eventId);

    return { deleted: true, id: dto.id };
  }
}
