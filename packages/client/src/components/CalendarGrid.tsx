import type { CalendarEvent } from "../types/event.types";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  groupEventsByDate,
  toDateKey,
  isSameDay,
} from "../utils/calendar";
import DayCell from "./DayCell";

interface CalendarGridProps {
  month: Date;
  events: CalendarEvent[];
  onSelectDay: (date: Date) => void;
}

export default function CalendarGrid({
  month,
  events,
  onSelectDay,
}: CalendarGridProps): JSX.Element {
  const cells = buildMonthGrid(month);
  const byDate = groupEventsByDate(events);
  const today = new Date();
  const monthIndex = month.getMonth();

  return (
    <div className="calendar-grid" role="grid" aria-label="Month">
      <div className="weekday-row" role="row">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="weekday-header" role="columnheader">
            {label}
          </div>
        ))}
      </div>
      <div className="day-grid">
        {cells.map((date) => (
          <DayCell
            key={toDateKey(date)}
            date={date}
            events={byDate.get(toDateKey(date)) ?? []}
            isCurrentMonth={date.getMonth() === monthIndex}
            isToday={isSameDay(date, today)}
            onSelectDay={onSelectDay}
          />
        ))}
      </div>
    </div>
  );
}
