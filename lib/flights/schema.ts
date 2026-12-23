import { z } from 'zod';
import {
  AIRCRAFT_TYPES,
  AIRPORT_CODES,
  FLIGHT_STATUS_VALUES,
  TERMINALS,
} from './constants';
import { DATE_PATTERN, TIME_PATTERN, isValidDateString, toUtcTimestamp } from './date';

const requiredDate = (label: string) =>
  z
    .string()
    .min(1, { error: `${label} is required` })
    .regex(DATE_PATTERN, { error: 'Choose a valid date' })
    .refine(isValidDateString, { error: 'Choose a valid date' });

const requiredTime = (label: string) =>
  z
    .string()
    .min(1, { error: `${label} is required` })
    .regex(TIME_PATTERN, { error: 'Choose a valid time (HH:mm)' });

export const flightFormSchema = z
  .object({
    flightNumber: z
      .string()
      .trim()
      .min(1, { error: 'Flight number is required' })
      .regex(/^SQ ?\d{1,4}$/i, {
        error: 'Use SQ followed by 1–4 digits (for example SQ 186)',
      }),
    origin: z.enum(AIRPORT_CODES, { error: 'Select an origin airport' }),
    destination: z.enum(AIRPORT_CODES, { error: 'Select a destination airport' }),
    departureDate: requiredDate('Departure date'),
    departureTime: requiredTime('Departure time'),
    arrivalDate: requiredDate('Arrival date'),
    arrivalTime: requiredTime('Arrival time'),
    terminal: z.enum(TERMINALS, { error: 'Select a terminal' }),
    gate: z
      .string()
      .trim()
      .min(1, { error: 'Gate is required' })
      .regex(/^[A-Z]\d{1,2}$/i, { error: 'Use a gate like A12' }),
    aircraft: z.enum(AIRCRAFT_TYPES, { error: 'Select an aircraft type' }),
    status: z.enum(FLIGHT_STATUS_VALUES, { error: 'Select a flight status' }),
    delayMinutes: z
      .number({ error: 'Enter delay minutes (use 0 when on time)' })
      .int({ error: 'Delay must be a whole number of minutes' })
      .min(0, { error: 'Delay cannot be negative' })
      .max(720, { error: 'Delay cannot exceed 720 minutes' }),
    notifyPassengers: z.boolean(),
    notes: z
      .string()
      .trim()
      .max(500, { error: 'Notes must be 500 characters or fewer' }),
  })
  .superRefine((data, ctx) => {
    if (data.origin === data.destination) {
      ctx.addIssue({
        code: 'custom',
        path: ['destination'],
        message: 'Destination must be different from origin',
      });
    }

    if (
      isValidDateString(data.departureDate) &&
      isValidDateString(data.arrivalDate) &&
      TIME_PATTERN.test(data.departureTime) &&
      TIME_PATTERN.test(data.arrivalTime)
    ) {
      const departure = toUtcTimestamp(data.departureDate, data.departureTime);
      const arrival = toUtcTimestamp(data.arrivalDate, data.arrivalTime);
      if (arrival <= departure) {
        ctx.addIssue({
          code: 'custom',
          path: ['arrivalTime'],
          message: 'Arrival must be after departure',
        });
      }
    }

    if (data.status === 'delayed' && data.delayMinutes < 15) {
      ctx.addIssue({
        code: 'custom',
        path: ['delayMinutes'],
        message: 'Delayed flights require at least 15 minutes of delay',
      });
    }

    if (data.status === 'cancelled' && data.delayMinutes > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['delayMinutes'],
        message: 'Cancelled flights cannot have delay minutes',
      });
    }
  });


export type FlightFormValues = z.infer<typeof flightFormSchema>;

export const DEFAULT_FLIGHT_VALUES: FlightFormValues = {
  flightNumber: '',
  origin: 'SGN',
  destination: 'SIN',
  departureDate: '',
  departureTime: '09:00',
  arrivalDate: '',
  arrivalTime: '13:00',
  terminal: 'T3',
  gate: '',
  aircraft: 'Airbus A350-900',
  status: 'scheduled',
  delayMinutes: 0,
  notifyPassengers: true,
  notes: '',
};
