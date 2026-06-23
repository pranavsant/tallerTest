import { useState, type FormEvent } from "react";
import type { CreateEventDTO, RecurrenceRule } from "../types/event.types";

interface EventFormProps {
  initialValues?: Partial<CreateEventDTO>;
  onSubmit: (dto: CreateEventDTO) => Promise<void>;
  isSubmitting?: boolean;
}

const RECURRENCE_OPTIONS: RecurrenceRule[] = [
  "none",
  "daily",
  "weekly",
  "monthly",
  "yearly",
];

export default function EventForm({
  initialValues,
  onSubmit,
  isSubmitting = false,
}: EventFormProps): JSX.Element {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [startAt, setStartAt] = useState(initialValues?.startAt ?? "");
  const [endAt, setEndAt] = useState(initialValues?.endAt ?? "");
  const [location, setLocation] = useState(initialValues?.location ?? "");
  const [recurrence, setRecurrence] = useState<RecurrenceRule>(
    initialValues?.recurrence ?? "none"
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setValidationError(null);

    if (!title.trim()) {
      setValidationError("Title is required.");
      return;
    }
    if (!startAt) {
      setValidationError("Start date/time is required.");
      return;
    }
    if (!endAt) {
      setValidationError("End date/time is required.");
      return;
    }
    if (new Date(startAt) > new Date(endAt)) {
      setValidationError("Start must be before end.");
      return;
    }

    await onSubmit({ title, description, startAt, endAt, location, recurrence });
  };

  return (
    <form className="event-form" onSubmit={(e) => void handleSubmit(e)}>
      {validationError && (
        <p className="error-message" role="alert">
          {validationError}
        </p>
      )}

      <label htmlFor="title">
        Title <span aria-hidden="true">*</span>
      </label>
      <input
        id="title"
        type="text"
        required
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Team standup"
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        maxLength={2000}
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional details…"
      />

      <label htmlFor="startAt">
        Start <span aria-hidden="true">*</span>
      </label>
      <input
        id="startAt"
        type="datetime-local"
        required
        value={startAt}
        onChange={(e) => setStartAt(new Date(e.target.value).toISOString())}
      />

      <label htmlFor="endAt">
        End <span aria-hidden="true">*</span>
      </label>
      <input
        id="endAt"
        type="datetime-local"
        required
        value={endAt}
        onChange={(e) => setEndAt(new Date(e.target.value).toISOString())}
      />

      <label htmlFor="location">Location</label>
      <input
        id="location"
        type="text"
        maxLength={300}
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="e.g. Conference Room B"
      />

      <label htmlFor="recurrence">Recurrence</label>
      <select
        id="recurrence"
        value={recurrence}
        onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
      >
        {RECURRENCE_OPTIONS.map((r) => (
          <option key={r} value={r}>
            {r.charAt(0).toUpperCase() + r.slice(1)}
          </option>
        ))}
      </select>

      <button type="submit" disabled={isSubmitting} className="btn btn-primary">
        {isSubmitting ? "Saving…" : "Save Event"}
      </button>
    </form>
  );
}
