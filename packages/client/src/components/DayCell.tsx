import type { CalendarEvent } from "../types/event.types";
import { formatTimeRange } from "../utils/calendar";

interface DayCellProps {
  date: Date;
  events: CalendarEvent[];
  isCurrentMonth: boolean;
  isToday: boolean;
  onSelectDay: (date: Date) => void;
}

const MAX_VISIBLE = 3;

export default function DayCell({
  date,
  events,
  isCurrentMonth,
  isToday,
  onSelectDay,
}: DayCellProps): JSX.Element {
  const className = [
    "day-cell",
    isCurrentMonth ? "" : "day-cell--muted",
    isToday ? "day-cell--today" : "",
    events.length > 0 ? "day-cell--has-events" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const label = `${date.toDateString()}${
    events.length ? `, ${events.length} event${events.length > 1 ? "s" : ""}` : ""
  }`;

  const visible = events.slice(0, MAX_VISIBLE);
  const overflow = events.length - visible.length;

  return (
    <button
      type="button"
      className={className}
      onClick={() => onSelectDay(date)}
      aria-label={label}
    >
      <span className="day-number">{date.getDate()}</span>
      <span className="day-events" title={events.length > 0 ? summarize(events) : undefined}>
        {visible.map((event) => (
          <span key={event.id} className="day-event" title={event.title}>
            {!event.startTime ? null : (
              <span className="day-event-time">{event.startTime}</span>
            )}
            <span className="day-event-title">{event.title}</span>
          </span>
        ))}
        {overflow > 0 && <span className="day-event-more">+{overflow} more</span>}
      </span>
    </button>
  );
}

function summarize(events: CalendarEvent[]): string {
  return events.map((e) => `${formatTimeRange(e)} ${e.title}`.trim()).join("\n");
}
