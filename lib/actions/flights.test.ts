import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FlightDTO } from '@/lib/flights/types';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  createFlight: vi.fn(),
  updateFlight: vi.fn(),
  deleteFlight: vi.fn(),
  changeFlightStatus: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('@/lib/auth/session', () => ({
  getSession: mocks.getSession,
}));

vi.mock('@/lib/data/flights', () => ({
  createFlight: mocks.createFlight,
  updateFlight: mocks.updateFlight,
  deleteFlight: mocks.deleteFlight,
  changeFlightStatus: mocks.changeFlightStatus,
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    mocks.redirect(url);
    throw new Error('NEXT_REDIRECT');
  },
}));

import {
  createFlightAction,
  deleteFlightAction,
  updateFlightAction,
  updateFlightStatusAction,
} from './flights';
import { DEFAULT_FLIGHT_VALUES, type FlightFormValues } from '@/lib/flights/schema';

const validInput: FlightFormValues = {
  ...DEFAULT_FLIGHT_VALUES,
  flightNumber: 'sq 186',
  origin: 'SGN',
  destination: 'SIN',
  departureDate: '2026-12-23',
  departureTime: '09:00',
  arrivalDate: '2026-12-23',
  arrivalTime: '12:05',
  terminal: 'T3',
  gate: 'a12',
  aircraft: 'Airbus A350-900',
  status: 'scheduled',
  delayMinutes: 0,
  notifyPassengers: true,
  notes: '',
};

const flightDto: FlightDTO = {
  id: 'flt_999',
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
  notes: '',
  createdAt: '2026-12-23T00:00:00.000Z',
  updatedAt: '2026-12-23T00:00:00.000Z',
};

describe('flight Server Actions authorization and validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('blocks a viewer replaying every mutation Server Action directly', async () => {
    mocks.getSession.mockResolvedValue({
      userId: 'usr_viewer',
      email: 'viewer@sqdemo.dev',
      name: 'An Pham',
      role: 'viewer',
    });

    const create = await createFlightAction(validInput);
    const update = await updateFlightAction('flt_001', validInput);
    const remove = await deleteFlightAction('flt_001');
    const status = await updateFlightStatusAction('flt_001', 'landed');

    for (const result of [create, update, remove, status]) {
      expect(result).toMatchObject({ ok: false, code: 'FORBIDDEN' });
    }
    expect(mocks.createFlight).not.toHaveBeenCalled();
    expect(mocks.updateFlight).not.toHaveBeenCalled();
    expect(mocks.deleteFlight).not.toHaveBeenCalled();
    expect(mocks.changeFlightStatus).not.toHaveBeenCalled();
  });

  it('forbids operations from deleting but allows create, update, and status changes', async () => {
    mocks.getSession.mockResolvedValue({
      userId: 'usr_ops',
      email: 'ops@sqdemo.dev',
      name: 'Linh Tran',
      role: 'operations',
    });
    mocks.createFlight.mockResolvedValue(flightDto);
    mocks.updateFlight.mockResolvedValue({ ...flightDto, gate: 'A12' });
    mocks.changeFlightStatus.mockResolvedValue({ ...flightDto, status: 'landed' });

    const remove = await deleteFlightAction('flt_999');
    expect(remove).toMatchObject({ ok: false, code: 'FORBIDDEN' });
    expect(mocks.deleteFlight).not.toHaveBeenCalled();

    const create = await createFlightAction(validInput);
    expect(create).toMatchObject({ ok: true, flightId: 'flt_999' });
    expect(mocks.createFlight).toHaveBeenCalledWith(
      expect.objectContaining({ flightNumber: 'SQ 186', gate: 'A12' }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/flights');

    const update = await updateFlightAction('flt_999', validInput);
    expect(update).toMatchObject({ ok: true, flightId: 'flt_999' });

    const status = await updateFlightStatusAction('flt_999', 'landed');
    expect(status).toMatchObject({ ok: true });
    expect(status.ok && status.message).toContain('Landed');
  });

  it('lets admin delete a flight', async () => {
    mocks.getSession.mockResolvedValue({
      userId: 'usr_admin',
      email: 'admin@sqdemo.dev',
      name: 'Minh Nguyen',
      role: 'admin',
    });
    mocks.deleteFlight.mockResolvedValue(undefined);

    const result = await deleteFlightAction('flt_999');
    expect(result).toEqual({ ok: true, message: 'The flight was deleted.' });
    expect(mocks.deleteFlight).toHaveBeenCalledWith('flt_999');
  });

  it('redirects unauthenticated mutations to login with a safe next path', async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(createFlightAction(validInput)).rejects.toThrow('NEXT_REDIRECT');
    expect(mocks.redirect).toHaveBeenCalledWith('/login?next=%2Fflights%2Fnew');
    expect(mocks.createFlight).not.toHaveBeenCalled();
  });

  it('revalidates the Zod schema on the server and returns field errors', async () => {
    mocks.getSession.mockResolvedValue({
      userId: 'usr_admin',
      email: 'admin@sqdemo.dev',
      name: 'Minh Nguyen',
      role: 'admin',
    });

    const result = await createFlightAction({ ...validInput, destination: 'SGN' });
    expect(result).toMatchObject({ ok: false, code: 'VALIDATION' });
    if (!result.ok) {
      expect(result.fieldErrors?.destination).toBe('Destination must be different from origin');
    }
    expect(mocks.createFlight).not.toHaveBeenCalled();
  });
});
