import { useState, type FormEvent } from "react";
import type { CreateEventInput } from "../types/event.types";

interface EventFormProps {
  initialValues?: Partial<CreateEventInput>;
  onSubmit: (input: CreateEventInput) => void | Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export default function EventForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Save Event",
}: EventFormProps): JSX.Element {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [date, setDate] = useState(initialValues?.date ?? "");
  const [startTime, setStartTime] = useState(initialValues?.startTime ?? "");
  const [endTime, setEndTime] = useState(initialValues?.endTime ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setValidationError(null);

    if (!title.trim()) {
      setValidationError("Title is required.");
      return;
    }
    if (!date) {
      setValidationError("Date is required.");
      return;
    }
    if (startTime && endTime && startTime > endTime) {
      setValidationError("Start time must be before end time.");
      return;
    }

    const input: CreateEventInput = { title: title.trim(), date };
    if (startTime) input.startTime = startTime;
    if (endTime) input.endTime = endTime;
    if (description.trim()) input.description = description.trim();

    await onSubmit(input);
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
        autoFocus
      />

      <label htmlFor="date">
        Date <span aria-hidden="true">*</span>
      </label>
      <input
        id="date"
        type="date"
        required
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <div className="form-row">
        <div className="form-col">
          <label htmlFor="startTime">Start time</label>
          <input
            id="startTime"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <div className="form-col">
          <label htmlFor="endTime">End time</label>
          <input
            id="endTime"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
      </div>

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        maxLength={2000}
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional notes…"
      />

      <div className="event-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
