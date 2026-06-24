import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventCard from "./EventCard";
import type { CalendarEvent } from "../types/event.types";

const baseEvent: CalendarEvent = {
  id: "evt-1",
  title: "Team Standup",
  date: "2026-06-23",
  startTime: "09:00",
  endTime: "09:30",
  description: "Daily sync",
  createdAt: "2026-06-01T00:00:00.000Z",
  updatedAt: "2026-06-01T00:00:00.000Z",
};

describe("EventCard", () => {
  it("renders the event title", () => {
    render(<EventCard event={baseEvent} />);
    expect(screen.getByText("Team Standup")).toBeInTheDocument();
  });

  it("renders the time range", () => {
    render(<EventCard event={baseEvent} />);
    expect(screen.getByText("09:00 – 09:30")).toBeInTheDocument();
  });

  it("shows 'All day' when no times are set", () => {
    const allDay: CalendarEvent = {
      id: baseEvent.id,
      title: baseEvent.title,
      date: baseEvent.date,
      createdAt: baseEvent.createdAt,
      updatedAt: baseEvent.updatedAt,
    };
    render(<EventCard event={allDay} />);
    expect(screen.getByText("All day")).toBeInTheDocument();
  });

  it("renders the description when present", () => {
    render(<EventCard event={baseEvent} />);
    expect(screen.getByText("Daily sync")).toBeInTheDocument();
  });

  it("invokes onSelect with the event when clicked", async () => {
    const onSelect = vi.fn();
    render(<EventCard event={baseEvent} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith(baseEvent);
  });
});
