import { useState } from "react";
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";
import { useEventsByRange } from "../hooks/useEvents";
import EventCard from "../components/EventCard";

export default function CalendarPage(): JSX.Element {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const startAt = startOfMonth(currentMonth).toISOString();
  const endAt = endOfMonth(currentMonth).toISOString();

  const { data: events, isLoading, isError, error } = useEventsByRange(startAt, endAt);

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <button
          onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
          aria-label="Previous month"
        >
          ‹
        </button>
        <h1>{format(currentMonth, "MMMM yyyy")}</h1>
        <button
          onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {isLoading && <p className="status-message">Loading events…</p>}
      {isError && (
        <p className="status-message error">
          Failed to load events: {error instanceof Error ? error.message : "Unknown error"}
        </p>
      )}

      {!isLoading && !isError && (
        <div className="event-list">
          {events && events.length > 0 ? (
            events.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <p className="status-message">No events this month.</p>
          )}
        </div>
      )}
    </div>
  );
}
