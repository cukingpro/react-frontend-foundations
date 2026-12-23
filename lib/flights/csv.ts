import { getStatusLabel } from './constants';
import { airportCity, formatDelay, formatFlightDate } from './format';
import type { FlightDTO } from './types';

function escapeCell(value: string | number | boolean): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function flightsToCsv(flights: FlightDTO[]): string {
  const header = [
    'Flight number',
    'Origin',
    'Origin city',
    'Destination',
    'Destination city',
    'Departure date',
    'Departure time',
    'Arrival date',
    'Arrival time',
    'Terminal',
    'Gate',
    'Aircraft',
    'Status',
    'Delay',
    'Notify passengers',
    'Notes',
  ];
  const rows = flights.map((flight) => [
    flight.flightNumber,
    flight.origin,
    airportCity(flight.origin),
    flight.destination,
    airportCity(flight.destination),
    formatFlightDate(flight.departureDate),
    flight.departureTime,
    formatFlightDate(flight.arrivalDate),
    flight.arrivalTime,
    flight.terminal,
    flight.gate,
    flight.aircraft,
    getStatusLabel(flight.status),
    formatDelay(flight.delayMinutes, flight.status),
    flight.notifyPassengers ? 'Yes' : 'No',
    flight.notes,
  ]);
  const lines = [header, ...rows].map((row) => row.map(escapeCell).join(','));
  return `${lines.join('\r\n')}\r\n`;
}
