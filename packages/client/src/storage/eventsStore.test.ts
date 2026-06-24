import { beforeEach, describe, expect, it } from "vitest";
import { eventsStore } from "./eventsStore";

describe("eventsStore", () => {
  beforeEach(() => {
    eventsStore._clear();
  });

  it("starts empty", () => {
    expect(eventsStore.list()).toEqual([]);
  });

  it("creates and persists an event", () => {
    const created = eventsStore.create({ title: "Lunch", date: "2026-06-23" });
    expect(created.id).toBeTruthy();
    expect(eventsStore.list()).toHaveLength(1);
    expect(eventsStore.getById(created.id)?.title).toBe("Lunch");
  });

  it("trims whitespace and omits empty optional fields", () => {
    const created = eventsStore.create({
      title: "  Gym  ",
      date: "2026-06-23",
      description: "   ",
    });
    expect(created.title).toBe("Gym");
    expect(created.description).toBeUndefined();
  });

  it("persists across separate reads (simulating a refresh)", () => {
    eventsStore.create({ title: "Persisted", date: "2026-06-23" });
    // A fresh read goes back to localStorage rather than any in-memory cache.
    expect(eventsStore.list().map((e) => e.title)).toContain("Persisted");
  });

  it("updates an existing event", () => {
    const created = eventsStore.create({ title: "Old", date: "2026-06-23" });
    const updated = eventsStore.update(created.id, {
      title: "New",
      startTime: "10:00",
    });
    expect(updated.title).toBe("New");
    expect(updated.startTime).toBe("10:00");
    expect(eventsStore.getById(created.id)?.title).toBe("New");
  });

  it("throws when updating a missing event", () => {
    expect(() => eventsStore.update("nope", { title: "x" })).toThrow();
  });

  it("removes an event", () => {
    const created = eventsStore.create({ title: "Doomed", date: "2026-06-23" });
    eventsStore.remove(created.id);
    expect(eventsStore.list()).toHaveLength(0);
  });

  it("sorts by date then start time", () => {
    eventsStore.create({ title: "B", date: "2026-06-24", startTime: "09:00" });
    eventsStore.create({ title: "A", date: "2026-06-23", startTime: "12:00" });
    eventsStore.create({ title: "C", date: "2026-06-23", startTime: "08:00" });
    expect(eventsStore.list().map((e) => e.title)).toEqual(["C", "A", "B"]);
  });
});
