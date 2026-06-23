import { Link } from "react-router-dom";
import { format } from "date-fns";
import type { EventDTO } from "../types/event.types";

interface EventCardProps {
  event: EventDTO;
}

export default function EventCard({ event }: EventCardProps): JSX.Element {
  const start = new Date(event.startAt);

  return (
    <Link to={`/events/${event.id}`} className="event-card">
      <div className="event-card-time">
        {event.isAllDay ? "All day" : format(start, "HH:mm")}
      </div>
      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        {event.location && (
          <p className="event-card-location">📍 {event.location}</p>
        )}
      </div>
      {event.recurrence !== "none" && (
        <span className="event-card-badge">{event.recurrence}</span>
      )}
    </Link>
  );
}
