import 'server-only';
import { apiFetch } from '@/lib/api/client';
import { NotFoundError } from '@/lib/api/errors';
import type { FlightStatus } from '@/lib/flights/constants';
import type { FlightFormValues } from '@/lib/flights/schema';
import type {
  FlightDTO,
  FlightListQuery,
  FlightListResult,
  FlightPagination,
  FlightSummary,
} from '@/lib/flights/types';

interface FlightListApiResponse {
  items: FlightDTO[];
  pagination: FlightPagination;
}

interface FlightSummaryApiResponse {
  summary: FlightSummary;
}

function toFlightDTO(raw: FlightDTO): FlightDTO {
  return {
    id: raw.id,
    flightNumber: raw.flightNumber,
    origin: raw.origin,
    destination: raw.destination,
    departureDate: raw.departureDate,
    departureTime: raw.departureTime,
    arrivalDate: raw.arrivalDate,
    arrivalTime: raw.arrivalTime,
    terminal: raw.terminal,
    gate: raw.gate,
    aircraft: raw.aircraft,
    status: raw.status,
    delayMinutes: raw.delayMinutes,
    notifyPassengers: raw.notifyPassengers,
    notes: raw.notes,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export async function listFlights(query: FlightListQuery): Promise<FlightListResult> {
  const response = await apiFetch<FlightListApiResponse>('/api/flights', {
    query: {
      search: query.q,
      mode: query.mode,
      status: query.status === 'all' ? undefined : query.status,
      origin: query.origin || undefined,
      destination: query.destination || undefined,
      departureDate: query.departureDate || undefined,
      sort: query.sort,
      order: query.order,
      page: query.page,
      pageSize: query.pageSize,
    },
  });
  return {
    items: response.items.map(toFlightDTO),
    pagination: response.pagination,
  };
}

export async function getFlightSummary(
  query: Pick<FlightListQuery, 'q' | 'mode' | 'origin' | 'destination' | 'departureDate'>,
): Promise<FlightSummary> {
  const response = await apiFetch<FlightSummaryApiResponse>('/api/flights/summary', {
    query: {
      search: query.q,
      mode: query.mode,
      origin: query.origin || undefined,
      destination: query.destination || undefined,
      departureDate: query.departureDate || undefined,
    },
  });
  return response.summary;
}

export async function getFlight(id: string): Promise<FlightDTO | null> {
  try {
    const response = await apiFetch<FlightDTO>(`/api/flights/${encodeURIComponent(id)}`);
    return toFlightDTO(response);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

export async function createFlight(input: FlightFormValues): Promise<FlightDTO> {
  const response = await apiFetch<FlightDTO>('/api/flights', {
    method: 'POST',
    body: input,
  });
  return toFlightDTO(response);
}

export async function updateFlight(id: string, input: FlightFormValues): Promise<FlightDTO> {
  const response = await apiFetch<FlightDTO>(`/api/flights/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  });
  return toFlightDTO(response);
}

export async function deleteFlight(id: string): Promise<void> {
  await apiFetch<void>(`/api/flights/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function changeFlightStatus(id: string, status: FlightStatus): Promise<FlightDTO> {
  const response = await apiFetch<FlightDTO>(
    `/api/flights/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  );
  return toFlightDTO(response);
}
