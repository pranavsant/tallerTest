import { useNavigate } from "react-router-dom";
import EventForm from "../components/EventForm";
import { useCreateEvent } from "../hooks/useEvents";
import type { CreateEventDTO } from "../types/event.types";

export default function NewEventPage(): JSX.Element {
  const navigate = useNavigate();
  const { mutateAsync: createEvent, isPending, error } = useCreateEvent();

  const handleSubmit = async (dto: CreateEventDTO): Promise<void> => {
    const event = await createEvent(dto);
    navigate(`/events/${event.id}`);
  };

  return (
    <div className="page">
      <h2>Create New Event</h2>
      {error && (
        <p className="error-message">
          {error instanceof Error ? error.message : "Something went wrong."}
        </p>
      )}
      <EventForm onSubmit={handleSubmit} isSubmitting={isPending} />
    </div>
  );
}
