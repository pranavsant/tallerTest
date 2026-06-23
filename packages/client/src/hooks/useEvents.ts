/**
 * useEvents — React Query hooks for the events resource.
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import { eventsApi } from "../api/eventsApi";
import type { EventDTO, CreateEventDTO, UpdateEventDTO } from "../types/event.types";

// ── Query keys ────────────────────────────────────────────────────────────────

export const eventKeys = {
  all: ["events"] as const,
  lists: () => [...eventKeys.all, "list"] as const,
  list: (filters?: Record<string, string>) =>
    [...eventKeys.lists(), filters] as const,
  details: () => [...eventKeys.all, "detail"] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
};

// ── Queries ───────────────────────────────────────────────────────────────────

export function useEvents(): UseQueryResult<EventDTO[]> {
  return useQuery({
    queryKey: eventKeys.lists(),
    queryFn: () => eventsApi.listAll(),
  });
}

export function useEventsByRange(
  startAt: string,
  endAt: string
): UseQueryResult<EventDTO[]> {
  return useQuery({
    queryKey: eventKeys.list({ startAt, endAt }),
    queryFn: () => eventsApi.getByRange(startAt, endAt),
    enabled: Boolean(startAt && endAt),
  });
}

export function useEvent(id: string): UseQueryResult<EventDTO> {
  return useQuery({
    queryKey: eventKeys.detail(id),
    queryFn: () => eventsApi.getById(id),
    enabled: Boolean(id),
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export function useCreateEvent(): UseMutationResult<EventDTO, Error, CreateEventDTO> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateEventDTO) => eventsApi.create(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
    },
  });
}

export function useUpdateEvent(
  id: string
): UseMutationResult<EventDTO, Error, Partial<UpdateEventDTO>> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: Partial<UpdateEventDTO>) => eventsApi.update(id, dto),
    onSuccess: (updated) => {
      queryClient.setQueryData(eventKeys.detail(id), updated);
      void queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
    },
  });
}

export function useDeleteEvent(): UseMutationResult<
  { deleted: boolean; id: string },
  Error,
  string
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventsApi.delete(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: eventKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
    },
  });
}
