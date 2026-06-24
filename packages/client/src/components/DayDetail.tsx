import { useState } from "react";
import type { CalendarEvent, CreateEventInput } from "../types/event.types";
import { useCreateEvent, useDeleteEvent, useUpdateEvent } from "../hooks/useEvents";
import { formatTimeRange } from "../utils/calendar";
import EventCard from "./EventCard";
import EventForm from "./EventForm";

interface DayDetailProps {
  /** The selected day, as a `YYYY-MM-DD` key. */
  dateKey: string;
  events: CalendarEvent[];
  /** Close the surrounding modal. */
  onClose: () => void;
}

type Mode =
  | { kind: "list" }
  | { kind: "create" }
  | { kind: "view"; event: CalendarEvent }
  | { kind: "edit"; event: CalendarEvent };

export default function DayDetail({
  dateKey,
  events,
  onClose,
}: DayDetailProps): JSX.Element {
  const [mode, setMode] = useState<Mode>(
    events.length > 0 ? { kind: "list" } : { kind: "create" }
  );

  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const handleCreate = async (input: CreateEventInput): Promise<void> => {
    await createEvent.mutateAsync(input);
    setMode({ kind: "list" });
  };

  const handleUpdate = async (id: string, input: CreateEventInput): Promise<void> => {
    await updateEvent.mutateAsync({ id, input });
    setMode({ kind: "list" });
  };

  const handleDelete = async (event: CalendarEvent): Promise<void> => {
    if (!confirm(`Delete "${event.title}"?`)) return;
    await deleteEvent.mutateAsync(event.id);
    setMode({ kind: "list" });
  };

  // ── Create ────────────────────────────────────────────────────────────────
  if (mode.kind === "create") {
    return (
      <EventForm
        initialValues={{ date: dateKey }}
        submitLabel="Add Event"
        isSubmitting={createEvent.isPending}
        onSubmit={handleCreate}
        onCancel={events.length > 0 ? () => setMode({ kind: "list" }) : onClose}
      />
    );
  }

  // ── Edit ──────────────────────────────────────────────────────────────────
  if (mode.kind === "edit") {
    const { event } = mode;
    return (
      <EventForm
        initialValues={event}
        submitLabel="Save Changes"
        isSubmitting={updateEvent.isPending}
        onSubmit={(input) => handleUpdate(event.id, input)}
        onCancel={() => setMode({ kind: "view", event })}
      />
    );
  }

  // ── View single event ───────────────────────────────────────────────────────
  if (mode.kind === "view") {
    const { event } = mode;
    return (
      <div className="event-detail">
        <dl className="event-meta">
          <dt>Time</dt>
          <dd>{formatTimeRange(event)}</dd>
          {event.description && (
            <>
              <dt>Notes</dt>
              <dd className="event-notes">{event.description}</dd>
            </>
          )}
        </dl>
        <div className="event-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setMode({ kind: "list" })}
          >
            ← Back
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setMode({ kind: "edit", event })}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleteEvent.isPending}
            onClick={() => void handleDelete(event)}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  // ── List events for the day ──────────────────────────────────────────────────
  return (
    <div>
      {events.length === 0 ? (
        <p className="status-message">No events on this day.</p>
      ) : (
        <div className="event-list">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSelect={(e) => setMode({ kind: "view", event: e })}
            />
          ))}
        </div>
      )}
      <div className="event-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setMode({ kind: "create" })}
        >
          + Add Event
        </button>
      </div>
    </div>
  );
}
