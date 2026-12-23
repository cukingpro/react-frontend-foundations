import {
  AIRPORT_CODES,
  DEFAULT_PAGE_SIZE,
  FLIGHT_SORT_VALUES,
  FLIGHT_STATUS_VALUES,
  PAGE_SIZES,
  type AirportCode,
  type FlightSort,
  type FlightStatus,
  type SearchMode,
  type SortOrder,
} from './constants';
import { isValidDateString } from './date';
import type { FlightListQuery } from './types';

export type RawSearchParams =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function readParam(raw: RawSearchParams, key: string): string {
  if (raw instanceof URLSearchParams) return raw.get(key) ?? '';
  const value = raw[key];
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function parsePage(value: string): number {
  if (!/^\d+$/.test(value)) return 1;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function parseFlightSearchParams(raw: RawSearchParams): FlightListQuery {
  const modeRaw = readParam(raw, 'mode').toLowerCase();
  const mode: SearchMode = modeRaw === 'flight' ? 'flight' : 'route';

  const statusRaw = readParam(raw, 'status').toLowerCase();
  const status: FlightStatus | 'all' = (FLIGHT_STATUS_VALUES as readonly string[]).includes(
    statusRaw,
  )
    ? (statusRaw as FlightStatus)
    : 'all';

  const originRaw = readParam(raw, 'origin').toUpperCase();
  const origin: AirportCode | '' = (AIRPORT_CODES as readonly string[]).includes(originRaw)
    ? (originRaw as AirportCode)
    : '';

  const destinationRaw = readParam(raw, 'destination').toUpperCase();
  const destination: AirportCode | '' = (AIRPORT_CODES as readonly string[]).includes(
    destinationRaw,
  )
    ? (destinationRaw as AirportCode)
    : '';

  const departureDateRaw = readParam(raw, 'departureDate');
  const departureDate = isValidDateString(departureDateRaw) ? departureDateRaw : '';

  const sortRaw = readParam(raw, 'sort');
  const sort: FlightSort = (FLIGHT_SORT_VALUES as readonly string[]).includes(sortRaw)
    ? (sortRaw as FlightSort)
    : 'departureDate';

  const orderRaw = readParam(raw, 'order').toLowerCase();
  const order: SortOrder = orderRaw === 'desc' ? 'desc' : 'asc';

  const pageSizeRaw = readParam(raw, 'pageSize');
  const parsedPageSize = /^\d+$/.test(pageSizeRaw) ? Number.parseInt(pageSizeRaw, 10) : 0;
  const pageSize = (PAGE_SIZES as readonly number[]).includes(parsedPageSize)
    ? parsedPageSize
    : DEFAULT_PAGE_SIZE;

  return {
    q: readParam(raw, 'q').trim().slice(0, 80),
    mode,
    status,
    origin,
    destination,
    departureDate,
    sort,
    order,
    page: parsePage(readParam(raw, 'page')),
    pageSize,
  };
}

export function buildFlightSearchParams(query: Partial<FlightListQuery>): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.mode && query.mode !== 'route') params.set('mode', query.mode);
  if (query.status && query.status !== 'all') params.set('status', query.status);
  if (query.origin) params.set('origin', query.origin);
  if (query.destination) params.set('destination', query.destination);
  if (query.departureDate) params.set('departureDate', query.departureDate);
  if (query.sort && query.sort !== 'departureDate') params.set('sort', query.sort);
  if (query.order && query.order !== 'asc') params.set('order', query.order);
  if (query.page && query.page > 1) params.set('page', String(query.page));
  if (query.pageSize && query.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set('pageSize', String(query.pageSize));
  }
  return params;
}

export function hasActiveFilters(query: FlightListQuery): boolean {
  return (
    query.q.length > 0 ||
    query.status !== 'all' ||
    query.origin !== '' ||
    query.destination !== '' ||
    query.departureDate !== ''
  );
}
