import { describe, expect, it } from 'vitest';
import { flightFormSchema, type FlightFormValues } from './schema';

const validFlight: FlightFormValues = {
  flightNumber: 'SQ 186',
  origin: 'SGN',
  destination: 'SIN',
  departureDate: '2026-12-23',
  departureTime: '09:00',
  arrivalDate: '2026-12-23',
  arrivalTime: '12:05',
  terminal: 'T3',
  gate: 'A12',
  aircraft: 'Airbus A350-900',
  status: 'scheduled',
  delayMinutes: 0,
  notifyPassengers: true,
  notes: 'Check gate screens before boarding.',
};

function issuePaths(result: ReturnType<typeof flightFormSchema.safeParse>): string[] {
  if (result.success) return [];
  return result.error.issues.map((issue) => String(issue.path[0]));
}

describe('flightFormSchema', () => {
  it('accepts a complete valid flight', () => {
    const result = flightFormSchema.safeParse(validFlight);
    expect(result.success).toBe(true);
  });

  it('rejects a destination that matches the origin', () => {
    const result = flightFormSchema.safeParse({
      ...validFlight,
      destination: validFlight.origin,
    });
    expect(result.success).toBe(false);
    expect(issuePaths(result)).toContain('destination');
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'Destination must be different from origin',
        ),
      ).toBe(true);
    }
  });

  it('rejects an arrival that is not after departure', () => {
    const result = flightFormSchema.safeParse({
      ...validFlight,
      arrivalDate: '2026-12-23',
      arrivalTime: '08:59',
    });
    expect(result.success).toBe(false);
    expect(issuePaths(result)).toContain('arrivalTime');
  });

  it('allows an overnight arrival after departure', () => {
    const result = flightFormSchema.safeParse({
      ...validFlight,
      departureDate: '2026-12-23',
      departureTime: '23:55',
      arrivalDate: '2026-12-24',
      arrivalTime: '06:25',
    });
    expect(result.success).toBe(true);
  });

  it('requires delayed flights to have at least 15 minutes of delay', () => {
    const tooShort = flightFormSchema.safeParse({
      ...validFlight,
      status: 'delayed',
      delayMinutes: 10,
    });
    expect(tooShort.success).toBe(false);
    expect(issuePaths(tooShort)).toContain('delayMinutes');

    const validDelay = flightFormSchema.safeParse({
      ...validFlight,
      status: 'delayed',
      delayMinutes: 15,
    });
    expect(validDelay.success).toBe(true);
  });

  it('rejects cancelled flights that still have delay minutes', () => {
    const result = flightFormSchema.safeParse({
      ...validFlight,
      status: 'cancelled',
      delayMinutes: 20,
    });
    expect(result.success).toBe(false);
    expect(issuePaths(result)).toContain('delayMinutes');
  });

  it('validates flight number and gate formats', () => {
    const badFlightNumber = flightFormSchema.safeParse({
      ...validFlight,
      flightNumber: 'VN 186',
    });
    expect(badFlightNumber.success).toBe(false);
    expect(issuePaths(badFlightNumber)).toContain('flightNumber');

    const badGate = flightFormSchema.safeParse({ ...validFlight, gate: 'gate 12' });
    expect(badGate.success).toBe(false);
    expect(issuePaths(badGate)).toContain('gate');

    const compact = flightFormSchema.safeParse({ ...validFlight, flightNumber: 'sq186' });
    expect(compact.success).toBe(true);
  });

  it('reports required field errors for empty input', () => {
    const result = flightFormSchema.safeParse({
      ...validFlight,
      flightNumber: '',
      gate: '',
      departureDate: '',
      arrivalDate: '',
    });
    expect(result.success).toBe(false);
    const paths = issuePaths(result);
    expect(paths).toEqual(
      expect.arrayContaining(['flightNumber', 'gate', 'departureDate', 'arrivalDate']),
    );
  });
});
