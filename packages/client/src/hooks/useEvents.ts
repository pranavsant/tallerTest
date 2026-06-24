/**
 * useEvents — React Query hooks for the events resource.
 *
 * Data is persisted client-side (localStorage). React Query is still used so
 * that all views share one cache and refresh consistently after mutations.
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import { eventsApi } from "../api/eventsApi";
import type {
  CalendarEvent,
  CreateEventInput,
  UpdateEventInput,
} from "../types/event.types";

// ── Query keys ────────────────────────────────────────────────────────────────

export const eventKeys = {
  all: ["events"] as const,
  lists: () => [...eventKeys.all, "list"] as const,
  details: () => [...eventKeys.all, "detail"] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
};

// ── Queries ───────────────────────────────────────────────────────────────────

export function useEvents(): UseQueryResult<CalendarEvent[]> {
  return useQuery({
    queryKey: eventKeys.lists(),
    queryFn: () => eventsApi.listAll(),
  });
}

export function useEvent(id: string): UseQueryResult<CalendarEvent> {
  return useQuery({
    queryKey: eventKeys.detail(id),
    queryFn: () => eventsApi.getById(id),
    enabled: Boolean(id),
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export function useCreateEvent(): UseMutationResult<
  CalendarEvent,
  Error,
  CreateEventInput
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEventInput) => eventsApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: eventKeys.all });
    },
  });
}

export function useUpdateEvent(): UseMutationResult<
  CalendarEvent,
  Error,
  { id: string; input: UpdateEventInput }
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEventInput }) =>
      eventsApi.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(eventKeys.detail(updated.id), updated);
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
