import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useEvent, useDeleteEvent } from "../hooks/useEvents";

export default function EventDetailPage(): JSX.Element {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: event, isLoading, isError } = useEvent(id);
  const { mutateAsync: deleteEvent, isPending: isDeleting } = useDeleteEvent();

  if (isLoading) {
    return <p className="status-message">Loading…</p>;
  }

  if (isError || !event) {
    return <p className="status-message error">Event not found.</p>;
  }

  const handleDelete = async (): Promise<void> => {
    if (!confirm(`Delete "${event.title}"?`)) {
      return;
    }
    await deleteEvent(event.id);
    navigate("/");
  };

  return (
    <div className="page event-detail">
      <h2>{event.title}</h2>

      <dl className="event-meta">
        <dt>Start</dt>
        <dd>{format(new Date(event.startAt), "PPPp")}</dd>

        <dt>End</dt>
        <dd>{format(new Date(event.endAt), "PPPp")}</dd>

        {event.location && (
          <>
            <dt>Location</dt>
            <dd>{event.location}</dd>
          </>
        )}

        <dt>Recurrence</dt>
        <dd>{event.recurrence}</dd>

        {event.description && (
          <>
            <dt>Description</dt>
            <dd>{event.description}</dd>
          </>
        )}
      </dl>

      <div className="event-actions">
        <button onClick={() => navigate("/")} className="btn btn-secondary">
          ← Back
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="btn btn-danger"
        >
          {isDeleting ? "Deleting…" : "Delete Event"}
        </button>
      </div>
    </div>
  );
}
