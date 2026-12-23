import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FlightForm } from './flight-form';
import { DEFAULT_FLIGHT_VALUES, type FlightFormValues } from '@/lib/flights/schema';
import type { ActionResult } from '@/lib/flights/types';

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const validValues: FlightFormValues = {
  ...DEFAULT_FLIGHT_VALUES,
  flightNumber: '',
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
};

describe('FlightForm client component', () => {
  beforeEach(() => {
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  it('shows field errors under invalid fields and does not call the action', async () => {
    const user = userEvent.setup();
    const action = vi.fn<(values: FlightFormValues) => Promise<ActionResult>>();
    render(
      <FlightForm
        mode="create"
        defaultValues={DEFAULT_FLIGHT_VALUES}
        action={action}
        cancelHref="/flights"
      />,
    );

    await user.click(screen.getByRole('button', { name: /create flight/i }));

    expect(await screen.findByText('Flight number is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/flight number/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/departure date/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/arrival date/i)).toHaveAttribute('aria-invalid', 'true');
    expect(action).not.toHaveBeenCalled();
  });

  it('shows the cross-field business rule error on the destination field', async () => {
    const user = userEvent.setup();
    const action = vi.fn<(values: FlightFormValues) => Promise<ActionResult>>();
    render(
      <FlightForm
        mode="create"
        defaultValues={{ ...validValues, flightNumber: 'SQ 186', destination: 'SGN' }}
        action={action}
        cancelHref="/flights"
      />,
    );

    await user.click(screen.getByRole('button', { name: /create flight/i }));

    expect(await screen.findByText('Destination must be different from origin')).toBeInTheDocument();
    expect(screen.getByLabelText(/destination airport/i)).toHaveAttribute('aria-invalid', 'true');
    expect(action).not.toHaveBeenCalled();
  });

  it('disables submit while pending and maps a backend field error after failure', async () => {
    const user = userEvent.setup();
    let resolveAction: (value: ActionResult) => void = () => {};
    const action = vi.fn(
      () =>
        new Promise<ActionResult>((resolve) => {
          resolveAction = resolve;
        }),
    );

    render(
      <FlightForm
        mode="create"
        defaultValues={{ ...validValues, flightNumber: '' }}
        action={action}
        cancelHref="/flights"
      />,
    );

    const flightNumberInput = screen.getByLabelText(/flight number/i);
    await user.type(flightNumberInput, 'SQ 186');
    await user.click(screen.getByRole('button', { name: /create flight/i }));

    const pendingButton = await screen.findByRole('button', { name: /creating flight/i });
    expect(pendingButton).toBeDisabled();
    expect(action).toHaveBeenCalledTimes(1);
    expect(pendingButton).toHaveAttribute('aria-disabled', 'true');

    await act(async () => {
      resolveAction({
        ok: false,
        code: 'VALIDATION',
        message: 'This flight number is already scheduled on that date',
        fieldErrors: {
          flightNumber: 'This flight number is already scheduled on that date',
        },
      });
    });

    expect(
      await screen.findByText('This flight number is already scheduled on that date'),
    ).toBeInTheDocument();
    expect(flightNumberInput).toHaveValue('SQ 186');
    expect(screen.getByRole('button', { name: /create flight/i })).not.toBeDisabled();
  });

  it('shows a form-level message when the server returns a non-field failure', async () => {
    const user = userEvent.setup();
    const action = vi.fn<(values: FlightFormValues) => Promise<ActionResult>>().mockResolvedValue({
      ok: false,
      code: 'UNKNOWN',
      message: 'Something went wrong. Please try again.',
    });

    render(
      <FlightForm
        mode="create"
        defaultValues={{ ...validValues, flightNumber: 'SQ 186' }}
        action={action}
        cancelHref="/flights"
      />,
    );

    await user.click(screen.getByRole('button', { name: /create flight/i }));

    expect(await screen.findByText('Could not save flight')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong. Please try again.')).toBeInTheDocument();
    expect(screen.getByLabelText(/flight number/i)).toHaveValue('SQ 186');
  });
});
