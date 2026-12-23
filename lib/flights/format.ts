import { getAirport, type AirportCode, type FlightStatus } from './constants';

const DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
});

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  timeZone: 'UTC',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

function parseDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function formatFlightDate(date: string): string {
  if (!date) return '—';
  const parsed = parseDate(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return DATE_FORMATTER.format(parsed);
}

export function formatFlightDateCompact(date: string): string {
  if (!date) return '—';
  const parsed = parseDate(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return `${SHORT_DATE_FORMATTER.format(parsed)}, ${WEEKDAY_FORMATTER.format(parsed)}`;
}

export function formatTimestamp(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return DATE_TIME_FORMATTER.format(parsed);
}

export function formatDelay(minutes: number, status?: FlightStatus): string {
  if (status === 'cancelled') return 'Flight cancelled';
  if (minutes <= 0) return 'On time';
  return `+${minutes} min`;
}

export function airportCity(code: AirportCode): string {
  return getAirport(code).city;
}


export function normalizeFlightNumber(value: string): string {
  const compact = value.trim().toUpperCase().replace(/\s+/g, '');
  if (/^SQ\d{1,4}$/.test(compact)) {
    return `SQ ${compact.slice(2)}`;
  }
  return value.trim().toUpperCase();
}
