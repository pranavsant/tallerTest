import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  formatTimeRange,
  fromDateKey,
  groupEventsByDate,
  isSameDay,
  toDateKey,
} from "./calendar";
import type { CalendarEvent } from "../types/event.types";

describe("calendar utils", () => {
  it("round-trips a date key", () => {
    const key = "2026-06-23";
    expect(toDateKey(fromDateKey(key))).toBe(key);
  });

  it("builds a 42-cell grid starting on a Sunday", () => {
    const grid = buildMonthGrid(new Date(2026, 5, 15)); // June 2026
    expect(grid).toHaveLength(42);
    expect(grid[0]?.getDay()).toBe(0); // Sunday
    // June 1 2026 is a Monday, so the grid starts on May 31.
    expect(toDateKey(grid[0] as Date)).toBe("2026-05-31");
  });

  it("detects the same day regardless of time", () => {
    expect(isSameDay(new Date(2026, 5, 23, 9), new Date(2026, 5, 23, 18))).toBe(true);
    expect(isSameDay(new Date(2026, 5, 23), new Date(2026, 5, 24))).toBe(false);
  });

  it("groups events by date key", () => {
    const events: CalendarEvent[] = [
      makeEvent("a", "2026-06-23"),
      makeEvent("b", "2026-06-23"),
      makeEvent("c", "2026-06-24"),
    ];
    const grouped = groupEventsByDate(events);
    expect(grouped.get("2026-06-23")).toHaveLength(2);
    expect(grouped.get("2026-06-24")).toHaveLength(1);
  });

  it("formats time ranges", () => {
    expect(formatTimeRange(makeEvent("a", "2026-06-23"))).toBe("All day");
    expect(formatTimeRange({ ...makeEvent("a", "2026-06-23"), startTime: "09:00" })).toBe(
      "09:00"
    );
    expect(
      formatTimeRange({
        ...makeEvent("a", "2026-06-23"),
        startTime: "09:00",
        endTime: "10:00",
      })
    ).toBe("09:00 – 10:00");
  });
});

function makeEvent(id: string, date: string): CalendarEvent {
  return {
    id,
    title: id,
    date,
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
  };
}
