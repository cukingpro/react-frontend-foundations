import type { FlightDTO } from './types';
import type { FlightFormValues } from './schema';

export function flightToFormValues(flight: FlightDTO): FlightFormValues {
  return {
    flightNumber: flight.flightNumber,
    origin: flight.origin,
    destination: flight.destination,
    departureDate: flight.departureDate,
    departureTime: flight.departureTime,
    arrivalDate: flight.arrivalDate,
    arrivalTime: flight.arrivalTime,
    terminal: flight.terminal,
    gate: flight.gate,
    aircraft: flight.aircraft,
    status: flight.status,
    delayMinutes: flight.delayMinutes,
    notifyPassengers: flight.notifyPassengers,
    notes: flight.notes,
  };
}
