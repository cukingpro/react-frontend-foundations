import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { env } from '../lib/env';
import { flightFormSchema } from '../lib/flights/schema';
import {
  AIRPORT_CODES,
  FLIGHT_STATUS_VALUES,
  FLIGHT_SORT_VALUES,
  type AirportCode,
  type FlightSort,
  type FlightStatus,
  type SortOrder,
} from '../lib/flights/constants';
import { getAirport, getStatusLabel } from '../lib/flights/constants';
import { normalizeFlightNumber } from '../lib/flights/format';
import { createSeedFlights } from './seed';
import type { FlightDTO } from '../lib/flights/types';

const DEMO_USERS = [
  {
    userId: 'usr_admin',
    email: 'admin@sqdemo.dev',
    password: 'admin123',
    name: 'Minh Nguyen',
    role: 'admin' as const,
  },
  {
    userId: 'usr_ops',
    email: 'ops@sqdemo.dev',
    password: 'ops123',
    name: 'Linh Tran',
    role: 'operations' as const,
  },
  {
    userId: 'usr_viewer',
    email: 'viewer@sqdemo.dev',
    password: 'viewer123',
    name: 'An Pham',
    role: 'viewer' as const,
  },
];

let flights: FlightDTO[] = createSeedFlights();
let nextId = flights.length + 1;

const app = new Hono();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function errorBody(code: string, message: string, fieldErrors?: Record<string, string>) {
  return { error: { code, message, ...(fieldErrors ? { fieldErrors } : {}) } };
}

app.use('/api/*', async (c, next) => {
  const authorization = c.req.header('authorization');
  if (authorization !== `Bearer ${env.API_TOKEN}`) {
    return c.json(errorBody('UNAUTHORIZED', 'Missing or invalid API token'), 401);
  }
  await next();
});

app.get('/health', (c) => c.json({ ok: true }));

app.post('/api/auth/login', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(errorBody('VALIDATION_ERROR', 'Invalid request body'), 400);
  }
  if (!isRecord(body) || typeof body.email !== 'string' || typeof body.password !== 'string') {
    return c.json(errorBody('VALIDATION_ERROR', 'Email and password are required'), 400);
  }
  const email = body.email.trim().toLowerCase();
  const user = DEMO_USERS.find((item) => item.email === email && item.password === body.password);
  if (!user) {
    return c.json(errorBody('INVALID_CREDENTIALS', 'Invalid email or password.'), 401);
  }
  return c.json({
    user: {
      userId: user.userId,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
});

interface FlightFilters {
  search: string;
  mode: 'route' | 'flight';
  status: FlightStatus | 'all';
  origin: AirportCode | '';
  destination: AirportCode | '';
  departureDate: string;
}

function parseFilters(query: Record<string, string | undefined>): FlightFilters {
  const search = (query.search ?? '').trim().toLowerCase().slice(0, 80);
  const mode = query.mode === 'flight' ? 'flight' : 'route';
  const status = (FLIGHT_STATUS_VALUES as readonly string[]).includes(query.status ?? '')
    ? (query.status as FlightStatus)
    : 'all';
  const origin = (AIRPORT_CODES as readonly string[]).includes((query.origin ?? '').toUpperCase())
    ? ((query.origin ?? '').toUpperCase() as AirportCode)
    : '';
  const destination = (AIRPORT_CODES as readonly string[]).includes(
    (query.destination ?? '').toUpperCase(),
  )
    ? ((query.destination ?? '').toUpperCase() as AirportCode)
    : '';
  const departureDate = /^\d{4}-\d{2}-\d{2}$/.test(query.departureDate ?? '')
    ? (query.departureDate as string)
    : '';
  return { search, mode, status, origin, destination, departureDate };
}

function applyBaseFilters(items: FlightDTO[], filters: FlightFilters): FlightDTO[] {
  return items.filter((flight) => {
    if (filters.origin && flight.origin !== filters.origin) return false;
    if (filters.destination && flight.destination !== filters.destination) return false;
    if (filters.departureDate && flight.departureDate !== filters.departureDate) return false;
    if (filters.search) {
      if (filters.mode === 'flight') {
        if (!flight.flightNumber.toLowerCase().includes(filters.search)) return false;
      } else {
        const origin = getAirport(flight.origin);
        const destination = getAirport(flight.destination);
        const haystack = [
          flight.origin,
          origin.city,
          origin.name,
          origin.country,
          flight.destination,
          destination.city,
          destination.name,
          destination.country,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(filters.search)) return false;
      }
    }
    return true;
  });
}

function buildSummary(items: FlightDTO[]) {
  const byStatus = Object.fromEntries(
    FLIGHT_STATUS_VALUES.map((status) => [status, 0]),
  ) as Record<FlightStatus, number>;
  for (const flight of items) byStatus[flight.status] += 1;
  return {
    total: items.length,
    byStatus,
    onTime: items.filter((flight) => flight.status !== 'delayed' && flight.status !== 'cancelled')
      .length,
    delayed: byStatus.delayed,
  };
}

const STATUS_ORDER: Record<FlightStatus, number> = {
  boarding: 0,
  departed: 1,
  delayed: 2,
  scheduled: 3,
  landed: 4,
  cancelled: 5,
};

function sortFlights(items: FlightDTO[], sort: FlightSort, order: SortOrder): FlightDTO[] {
  const direction = order === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    let comparison = 0;
    switch (sort) {
      case 'flightNumber':
        comparison = a.flightNumber.localeCompare(b.flightNumber, 'en', { numeric: true });
        break;
      case 'destination':
        comparison = getAirport(a.destination).city.localeCompare(getAirport(b.destination).city);
        break;
      case 'status':
        comparison = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
        break;
      case 'departureDate':
        comparison = `${a.departureDate}T${a.departureTime}`.localeCompare(
          `${b.departureDate}T${b.departureTime}`,
        );
        break;
    }
    if (comparison === 0) {
      comparison = `${a.departureDate}T${a.departureTime}`.localeCompare(
        `${b.departureDate}T${b.departureTime}`,
      );
    }
    return comparison * direction;
  });
}

function parsePositiveInt(value: string | undefined, fallback: number, max: number): number {
  if (!value || !/^\d+$/.test(value)) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

app.get('/api/flights', (c) => {
  const filters = parseFilters(c.req.query());
  const sortRaw = c.req.query('sort') ?? 'departureDate';
  const sort = (FLIGHT_SORT_VALUES as readonly string[]).includes(sortRaw)
    ? (sortRaw as FlightSort)
    : 'departureDate';
  const order: SortOrder = c.req.query('order') === 'desc' ? 'desc' : 'asc';
  const page = parsePositiveInt(c.req.query('page'), 1, 1_000_000);
  const pageSize = parsePositiveInt(c.req.query('pageSize'), 8, 1000);

  let filtered = applyBaseFilters(flights, filters);
  if (filters.status !== 'all') {
    filtered = filtered.filter((flight) => flight.status === filters.status);
  }
  const sorted = sortFlights(filtered, sort, order);
  const total = sorted.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);
  return c.json({
    items,
    pagination: { page, pageSize, total, totalPages },
  });
});

app.get('/api/flights/summary', (c) => {
  const filters = parseFilters(c.req.query());
  const base = applyBaseFilters(flights, filters);
  return c.json({ summary: buildSummary(base) });
});

app.get('/api/flights/:id', (c) => {
  const flight = flights.find((item) => item.id === c.req.param('id'));
  if (!flight) return c.json(errorBody('NOT_FOUND', 'Flight not found'), 404);
  return c.json(flight);
});

function validateFlightBody(body: unknown) {
  const parsed = flightFormSchema.safeParse(body);
  if (parsed.success) {
    return {
      success: true as const,
      data: {
        ...parsed.data,
        flightNumber: normalizeFlightNumber(parsed.data.flightNumber),
        gate: parsed.data.gate.toUpperCase(),
      },
    };
  }
  const fieldErrors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return {
    success: false as const,
    message: parsed.error.issues[0]?.message ?? 'Please check the highlighted fields.',
    fieldErrors,
  };
}

function hasDuplicate(flightNumber: string, departureDate: string, ignoreId?: string): boolean {
  return flights.some(
    (item) =>
      item.id !== ignoreId &&
      item.flightNumber === flightNumber &&
      item.departureDate === departureDate,
  );
}

app.post('/api/flights', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(errorBody('VALIDATION_ERROR', 'Invalid request body'), 400);
  }
  const validation = validateFlightBody(body);
  if (!validation.success) {
    return c.json(errorBody('VALIDATION_ERROR', validation.message, validation.fieldErrors), 422);
  }
  if (hasDuplicate(validation.data.flightNumber, validation.data.departureDate)) {
    return c.json(
      errorBody('FLIGHT_EXISTS', 'A flight with this number already exists on that date.', {
        flightNumber: 'This flight number is already scheduled on that date',
      }),
      409,
    );
  }
  const now = new Date().toISOString();
  const created: FlightDTO = {
    id: `flt_${String(nextId).padStart(3, '0')}`,
    ...validation.data,
    createdAt: now,
    updatedAt: now,
  };
  nextId += 1;
  flights = [...flights, created];
  return c.json(created, 201);
});

app.patch('/api/flights/:id', async (c) => {
  const id = c.req.param('id');
  const existing = flights.find((item) => item.id === id);
  if (!existing) return c.json(errorBody('NOT_FOUND', 'Flight not found'), 404);
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(errorBody('VALIDATION_ERROR', 'Invalid request body'), 400);
  }
  const validation = validateFlightBody(body);
  if (!validation.success) {
    return c.json(errorBody('VALIDATION_ERROR', validation.message, validation.fieldErrors), 422);
  }
  if (hasDuplicate(validation.data.flightNumber, validation.data.departureDate, id)) {
    return c.json(
      errorBody('FLIGHT_EXISTS', 'A flight with this number already exists on that date.', {
        flightNumber: 'This flight number is already scheduled on that date',
      }),
      409,
    );
  }
  const updated: FlightDTO = {
    ...existing,
    ...validation.data,
    updatedAt: new Date().toISOString(),
  };
  flights = flights.map((item) => (item.id === id ? updated : item));
  return c.json(updated);
});

app.patch('/api/flights/:id/status', async (c) => {
  const id = c.req.param('id');
  const existing = flights.find((item) => item.id === id);
  if (!existing) return c.json(errorBody('NOT_FOUND', 'Flight not found'), 404);
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(errorBody('VALIDATION_ERROR', 'Invalid request body'), 400);
  }
  if (
    !isRecord(body) ||
    typeof body.status !== 'string' ||
    !(FLIGHT_STATUS_VALUES as readonly string[]).includes(body.status)
  ) {
    return c.json(errorBody('VALIDATION_ERROR', 'A valid status is required'), 422);
  }
  const status = body.status as FlightStatus;
  let delayMinutes = existing.delayMinutes;
  if (status === 'delayed' && delayMinutes < 15) delayMinutes = 15;
  if (status === 'cancelled' || status === 'scheduled') delayMinutes = 0;
  const updated: FlightDTO = {
    ...existing,
    status,
    delayMinutes,
    updatedAt: new Date().toISOString(),
  };
  flights = flights.map((item) => (item.id === id ? updated : item));
  return c.json(updated);
});

app.delete('/api/flights/:id', (c) => {
  const id = c.req.param('id');
  const existing = flights.find((item) => item.id === id);
  if (!existing) return c.json(errorBody('NOT_FOUND', 'Flight not found'), 404);
  flights = flights.filter((item) => item.id !== id);
  return c.body(null, 204);
});

app.notFound((c) => c.json(errorBody('NOT_FOUND', 'Endpoint not found'), 404));

app.onError((error, c) => {
  console.error('[mock-api] Unexpected error', error);
  return c.json(errorBody('SYSTEM_ERROR', 'Unexpected mock API error'), 500);
});

const port = Number(env.MOCK_API_PORT ?? '4000');

serve({ fetch: app.fetch, port, hostname: '127.0.0.1' }, (info) => {
  console.info(`[mock-api] Singapore Airlines Flight Status API running on http://127.0.0.1:${info.port}`);
  console.info(
    `[mock-api] Seeded ${flights.length} flights across statuses: ${FLIGHT_STATUS_VALUES.map(
      (status) => `${getStatusLabel(status)}`,
    ).join(', ')}`,
  );
});
