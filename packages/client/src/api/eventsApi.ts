/**
 * eventsApi — thin HTTP client for the Calendar API.
 *
 * All server communication is centralised here; components never call
 * fetch/axios directly.
 */

import axios from "axios";
import type {
  EventDTO,
  CreateEventDTO,
  UpdateEventDTO,
} from "../types/event.types";

const apiClient = axios.create({
  baseURL: "/api/v1",
  headers: { "Content-Type": "application/json" },
});

// Unwrap the { data: T } envelope returned by the server
apiClient.interceptors.response.use((response) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  if (response.data && "data" in response.data) {
    return { ...response, data: response.data.data };
  }
  return response;
});

// ── API functions ─────────────────────────────────────────────────────────────

export const eventsApi = {
  listAll: async (): Promise<EventDTO[]> => {
    const res = await apiClient.get<EventDTO[]>("/events");
    return res.data;
  },

  getById: async (id: string): Promise<EventDTO> => {
    const res = await apiClient.get<EventDTO>(`/events/${id}`);
    return res.data;
  },

  getByRange: async (startAt: string, endAt: string): Promise<EventDTO[]> => {
    const res = await apiClient.get<EventDTO[]>("/events/range", {
      params: { startAt, endAt },
    });
    return res.data;
  },

  create: async (dto: CreateEventDTO): Promise<EventDTO> => {
    const res = await apiClient.post<EventDTO>("/events", dto);
    return res.data;
  },

  update: async (id: string, dto: Partial<UpdateEventDTO>): Promise<EventDTO> => {
    const res = await apiClient.patch<EventDTO>(`/events/${id}`, dto);
    return res.data;
  },

  delete: async (id: string): Promise<{ deleted: boolean; id: string }> => {
    const res = await apiClient.delete<{ deleted: boolean; id: string }>(
      `/events/${id}`
    );
    return res.data;
  },
};
