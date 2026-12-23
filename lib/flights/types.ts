import type {
  AircraftType,
  AirportCode,
  FlightSort,
  FlightStatus,
  SearchMode,
  SortOrder,
  Terminal,
} from './constants';
import type { FlightFormValues } from './schema';

export interface FlightDTO {
  id: string;
  flightNumber: string;
  origin: AirportCode;
  destination: AirportCode;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  terminal: Terminal;
  gate: string;
  aircraft: AircraftType;
  status: FlightStatus;
  delayMinutes: number;
  notifyPassengers: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlightListQuery {
  q: string;
  mode: SearchMode;
  status: FlightStatus | 'all';
  origin: AirportCode | '';
  destination: AirportCode | '';
  departureDate: string;
  sort: FlightSort;
  order: SortOrder;
  page: number;
  pageSize: number;
}

export interface FlightPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface FlightListResult {
  items: FlightDTO[];
  pagination: FlightPagination;
}

export interface FlightSummary {
  total: number;
  byStatus: Record<FlightStatus, number>;
  onTime: number;
  delayed: number;
}

export type FlightFormFieldErrors = {
  [K in keyof FlightFormValues]?: string;
};

export type ActionFailureCode =
  | 'VALIDATION'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'UNKNOWN';

export interface ActionSuccess {
  ok: true;
  message: string;
  flightId?: string;
}

export interface ActionFailure {
  ok: false;
  code: ActionFailureCode;
  message: string;
  fieldErrors?: FlightFormFieldErrors;
}

export type ActionResult = ActionSuccess | ActionFailure;
