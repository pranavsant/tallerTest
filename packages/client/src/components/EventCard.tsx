import type { CalendarEvent } from "../types/event.types";
import { formatTimeRange } from "../utils/calendar";

interface EventCardProps {
  event: CalendarEvent;
  onSelect?: (event: CalendarEvent) => void;
}

/** A single event row, used in the day-detail list. */
export default function EventCard({ event, onSelect }: EventCardProps): JSX.Element {
  return (
    <button type="button" className="event-card" onClick={() => onSelect?.(event)}>
      <div className="event-card-time">{formatTimeRange(event)}</div>
      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        {event.description && <p className="event-card-location">{event.description}</p>}
      </div>
    </button>
  );
}
