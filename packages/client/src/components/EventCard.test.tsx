import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EventCard from "./EventCard";
import type { EventDTO } from "../types/event.types";

const mockEvent: EventDTO = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  title: "Team Standup",
  description: "Daily sync",
  startAt: "2024-08-01T09:00:00.000Z",
  endAt: "2024-08-01T09:30:00.000Z",
  location: "Room A",
  recurrence: "daily",
  isAllDay: false,
  createdAt: "2024-08-01T00:00:00.000Z",
  updatedAt: "2024-08-01T00:00:00.000Z",
};

describe("EventCard", () => {
  it("renders the event title", () => {
    render(
      <MemoryRouter>
        <EventCard event={mockEvent} />
      </MemoryRouter>
    );
    expect(screen.getByText("Team Standup")).toBeInTheDocument();
  });

  it("renders the location", () => {
    render(
      <MemoryRouter>
        <EventCard event={mockEvent} />
      </MemoryRouter>
    );
    expect(screen.getByText(/Room A/)).toBeInTheDocument();
  });

  it("renders the recurrence badge for recurring events", () => {
    render(
      <MemoryRouter>
        <EventCard event={mockEvent} />
      </MemoryRouter>
    );
    expect(screen.getByText("daily")).toBeInTheDocument();
  });

  it("does not render badge for non-recurring events", () => {
    render(
      <MemoryRouter>
        <EventCard event={{ ...mockEvent, recurrence: "none" }} />
      </MemoryRouter>
    );
    expect(screen.queryByText("none")).not.toBeInTheDocument();
  });

  it("links to the event detail page", () => {
    render(
      <MemoryRouter>
        <EventCard event={mockEvent} />
      </MemoryRouter>
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", `/events/${mockEvent.id}`);
  });
});
