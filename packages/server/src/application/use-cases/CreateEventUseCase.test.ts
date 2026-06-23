import { CreateEventUseCase } from "./CreateEventUseCase";
import { EventConflictService } from "../../domain/services/EventConflictService";
import type { IEventRepository } from "../../domain/repositories/IEventRepository";
import type { IIdGenerator } from "../ports/IIdGenerator";
import type { Event } from "../../domain/entities/Event";
import type { EventId } from "../../domain/value-objects/EventId";
import type { DateRange } from "../../domain/value-objects/DateRange";
import { ConflictError } from "../errors/ApplicationError";

// ── Mocks ────────────────────────────────────────────────────────────────────

const FIXED_UUID = "550e8400-e29b-41d4-a716-446655440001";

const mockRepository: jest.Mocked<IEventRepository> = {
  save: jest.fn(),
  findById: jest.fn(),
  findByDateRange: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockIdGenerator: jest.Mocked<IIdGenerator> = {
  generate: jest.fn().mockReturnValue(FIXED_UUID),
};

// ── Tests ────────────────────────────────────────────────────────────────────

describe("CreateEventUseCase", () => {
  let useCase: CreateEventUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepository.findByDateRange.mockResolvedValue([]);
    mockRepository.save.mockResolvedValue(undefined);

    useCase = new CreateEventUseCase(
      mockRepository,
      mockIdGenerator,
      new EventConflictService()
    );
  });

  it("creates an event and returns a DTO", async () => {
    const dto = await useCase.execute({
      title: "Sprint Planning",
      startAt: "2024-08-01T09:00:00.000Z",
      endAt: "2024-08-01T10:00:00.000Z",
    });

    expect(dto.id).toBe(FIXED_UUID);
    expect(dto.title).toBe("Sprint Planning");
    expect(dto.recurrence).toBe("none");
    expect(mockRepository.save).toHaveBeenCalledTimes(1);
  });

  it("throws ConflictError when events overlap", async () => {
    // Return a fake overlapping event from the repo
    const fakeEvent = {
      id: { value: "550e8400-e29b-41d4-a716-446655440099" } as EventId,
      dateRange: {
        overlapsWith: (_other: DateRange): boolean => true,
      } as DateRange,
    } as unknown as Event;

    mockRepository.findByDateRange.mockResolvedValue([fakeEvent]);

    await expect(
      useCase.execute({
        title: "Conflicting Event",
        startAt: "2024-08-01T09:30:00.000Z",
        endAt: "2024-08-01T10:30:00.000Z",
      })
    ).rejects.toThrow(ConflictError);

    expect(mockRepository.save).not.toHaveBeenCalled();
  });

  it("throws ValidationError for invalid date", async () => {
    const { ValidationError } = await import("../errors/ApplicationError");
    await expect(
      useCase.execute({
        title: "Bad date event",
        startAt: "not-a-date",
        endAt: "2024-08-01T10:00:00.000Z",
      })
    ).rejects.toThrow(ValidationError);
  });
});
