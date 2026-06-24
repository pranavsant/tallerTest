import { useMemo, useState } from "react";
import { useEvents } from "../hooks/useEvents";
import CalendarGrid from "../components/CalendarGrid";
import DayDetail from "../components/DayDetail";
import Modal from "../components/Modal";
import { fromDateKey, groupEventsByDate, toDateKey } from "../utils/calendar";

const MONTH_FORMAT = new Intl.DateTimeFormat(undefined, {
  month: "long",
  year: "numeric",
});

const DAY_FORMAT = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export default function CalendarPage(): JSX.Element {
  const [month, setMonth] = useState(() => new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const { data: events = [], isLoading, isError, error } = useEvents();

  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);

  const goToPrevMonth = (): void =>
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const goToNextMonth = (): void =>
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
  const goToToday = (): void => setMonth(new Date());

  const selectedEvents = selectedDateKey ? (eventsByDate.get(selectedDateKey) ?? []) : [];

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <button onClick={goToPrevMonth} aria-label="Previous month">
          ‹
        </button>
        <h1>{MONTH_FORMAT.format(month)}</h1>
        <button onClick={goToNextMonth} aria-label="Next month">
          ›
        </button>
        <button className="btn btn-secondary today-btn" onClick={goToToday}>
          Today
        </button>
      </div>

      {isLoading && <p className="status-message">Loading events…</p>}
      {isError && (
        <p className="status-message error">
          Failed to load events:{" "}
          {error instanceof Error ? error.message : "Unknown error"}
        </p>
      )}

      {!isLoading && !isError && (
        <CalendarGrid
          month={month}
          events={events}
          onSelectDay={(date) => setSelectedDateKey(toDateKey(date))}
        />
      )}

      {selectedDateKey && (
        <Modal
          title={DAY_FORMAT.format(fromDateKey(selectedDateKey))}
          onClose={() => setSelectedDateKey(null)}
        >
          <DayDetail
            dateKey={selectedDateKey}
            events={selectedEvents}
            onClose={() => setSelectedDateKey(null)}
          />
        </Modal>
      )}
    </div>
  );
}
