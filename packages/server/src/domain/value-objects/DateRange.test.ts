import { DateRange } from "./DateRange";
import { DomainError } from "../errors/DomainError";

describe("DateRange", () => {
  const t = (iso: string): Date => new Date(iso);

  describe("create", () => {
    it("creates a valid range", () => {
      const range = DateRange.create(t("2024-06-01T09:00:00Z"), t("2024-06-01T10:00:00Z"));
      expect(range.start.toISOString()).toBe("2024-06-01T09:00:00.000Z");
      expect(range.end.toISOString()).toBe("2024-06-01T10:00:00.000Z");
    });

    it("allows start === end (zero-duration point)", () => {
      const date = t("2024-06-01T09:00:00Z");
      expect(() => DateRange.create(date, date)).not.toThrow();
    });

    it("throws when start is after end", () => {
      expect(() =>
        DateRange.create(t("2024-06-01T10:00:00Z"), t("2024-06-01T09:00:00Z"))
      ).toThrow(DomainError);
    });

    it("throws on invalid start date", () => {
      expect(() => DateRange.create(new Date("bad"), t("2024-06-01T10:00:00Z"))).toThrow(DomainError);
    });
  });

  describe("overlapsWith", () => {
    it("detects overlap", () => {
      const a = DateRange.create(t("2024-06-01T08:00:00Z"), t("2024-06-01T10:00:00Z"));
      const b = DateRange.create(t("2024-06-01T09:00:00Z"), t("2024-06-01T11:00:00Z"));
      expect(a.overlapsWith(b)).toBe(true);
    });

    it("no overlap when adjacent", () => {
      const a = DateRange.create(t("2024-06-01T08:00:00Z"), t("2024-06-01T09:00:00Z"));
      const b = DateRange.create(t("2024-06-01T10:00:00Z"), t("2024-06-01T11:00:00Z"));
      expect(a.overlapsWith(b)).toBe(false);
    });
  });

  describe("durationMs", () => {
    it("returns correct ms", () => {
      const range = DateRange.create(t("2024-06-01T09:00:00Z"), t("2024-06-01T10:00:00Z"));
      expect(range.durationMs()).toBe(60 * 60 * 1000);
    });
  });
});
