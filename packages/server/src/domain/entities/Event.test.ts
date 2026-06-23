import { Event } from "./Event";
import { EventId } from "../value-objects/EventId";
import { DateRange } from "../value-objects/DateRange";
import { DomainError } from "../errors/DomainError";

const makeId = (): EventId => EventId.from("550e8400-e29b-41d4-a716-446655440000");
const makeRange = (): DateRange =>
  DateRange.create(new Date("2024-07-01T10:00:00Z"), new Date("2024-07-01T11:00:00Z"));

describe("Event entity", () => {
  it("creates a valid event with defaults", () => {
    const event = Event.create({
      id: makeId(),
      title: "Team standup",
      dateRange: makeRange(),
    });

    expect(event.title).toBe("Team standup");
    expect(event.description).toBe("");
    expect(event.location).toBe("");
    expect(event.recurrence).toBe("none");
  });

  it("trims the title on creation", () => {
    const event = Event.create({
      id: makeId(),
      title: "  Trimmed  ",
      dateRange: makeRange(),
    });
    expect(event.title).toBe("Trimmed");
  });

  it("throws DomainError for empty title", () => {
    expect(() =>
      Event.create({ id: makeId(), title: "   ", dateRange: makeRange() })
    ).toThrow(DomainError);
  });

  it("throws DomainError for title exceeding max length", () => {
    expect(() =>
      Event.create({ id: makeId(), title: "x".repeat(201), dateRange: makeRange() })
    ).toThrow(DomainError);
  });

  it("updates title and bumps updatedAt", async () => {
    const event = Event.create({
      id: makeId(),
      title: "Original",
      dateRange: makeRange(),
    });
    const before = event.updatedAt;
    await new Promise((r) => setTimeout(r, 5));
    event.updateTitle("Updated");
    expect(event.title).toBe("Updated");
    expect(event.updatedAt.getTime()).toBeGreaterThan(before.getTime());
  });

  it("detects overlap with another event", () => {
    const range1 = DateRange.create(
      new Date("2024-07-01T10:00:00Z"),
      new Date("2024-07-01T12:00:00Z")
    );
    const range2 = DateRange.create(
      new Date("2024-07-01T11:00:00Z"),
      new Date("2024-07-01T13:00:00Z")
    );
    const e1 = Event.create({ id: makeId(), title: "A", dateRange: range1 });
    const e2 = Event.create({ id: makeId(), title: "B", dateRange: range2 });

    expect(e1.overlapsWith(e2)).toBe(true);
  });
});
