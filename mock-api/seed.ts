import type { AirportCode, AircraftType, FlightStatus, Terminal } from '../lib/flights/constants';
import type { FlightDTO } from '../lib/flights/types';

interface RouteTemplate {
  flightNumber: string;
  origin: AirportCode;
  destination: AirportCode;
  departureTime: string;
  arrivalTime: string;
  aircraft: AircraftType;
  terminal: Terminal;
  gate: string;
}

const ROUTES: RouteTemplate[] = [
  { flightNumber: 'SQ 186', origin: 'SGN', destination: 'SIN', departureTime: '09:00', arrivalTime: '12:05', aircraft: 'Airbus A350-900', terminal: 'T3', gate: 'A12' },
  { flightNumber: 'SQ 185', origin: 'SIN', destination: 'SGN', departureTime: '14:00', arrivalTime: '15:10', aircraft: 'Airbus A350-900', terminal: 'T3', gate: 'B04' },
  { flightNumber: 'SQ 177', origin: 'HAN', destination: 'SIN', departureTime: '10:15', arrivalTime: '14:35', aircraft: 'Airbus A350-900', terminal: 'T3', gate: 'A08' },
  { flightNumber: 'SQ 176', origin: 'SIN', destination: 'HAN', departureTime: '07:15', arrivalTime: '10:35', aircraft: 'Boeing 787-10', terminal: 'T2', gate: 'C11' },
  { flightNumber: 'SQ 171', origin: 'DAD', destination: 'SIN', departureTime: '18:20', arrivalTime: '22:20', aircraft: 'Airbus A350-900', terminal: 'T3', gate: 'A15' },
  { flightNumber: 'SQ 172', origin: 'SIN', destination: 'DAD', departureTime: '13:40', arrivalTime: '17:10', aircraft: 'Boeing 787-10', terminal: 'T2', gate: 'C06' },
  { flightNumber: 'SQ 970', origin: 'SIN', destination: 'BKK', departureTime: '08:20', arrivalTime: '09:55', aircraft: 'Airbus A350-900', terminal: 'T3', gate: 'A03' },
  { flightNumber: 'SQ 971', origin: 'BKK', destination: 'SIN', departureTime: '11:05', arrivalTime: '14:25', aircraft: 'Airbus A350-900', terminal: 'T3', gate: 'A09' },
  { flightNumber: 'SQ 106', origin: 'SIN', destination: 'KUL', departureTime: '09:10', arrivalTime: '10:15', aircraft: 'Boeing 787-10', terminal: 'T2', gate: 'C14' },
  { flightNumber: 'SQ 107', origin: 'KUL', destination: 'SIN', departureTime: '11:25', arrivalTime: '12:35', aircraft: 'Boeing 787-10', terminal: 'T2', gate: 'C02' },
  { flightNumber: 'SQ 868', origin: 'SIN', destination: 'HKG', departureTime: '11:30', arrivalTime: '15:25', aircraft: 'Airbus A380-800', terminal: 'T3', gate: 'A01' },
  { flightNumber: 'SQ 869', origin: 'HKG', destination: 'SIN', departureTime: '16:45', arrivalTime: '20:40', aircraft: 'Airbus A380-800', terminal: 'T3', gate: 'A18' },
  { flightNumber: 'SQ 12', origin: 'SIN', destination: 'NRT', departureTime: '09:30', arrivalTime: '17:20', aircraft: 'Airbus A350-900ULR', terminal: 'T3', gate: 'A05' },
  { flightNumber: 'SQ 11', origin: 'NRT', destination: 'SIN', departureTime: '18:40', arrivalTime: '00:55', aircraft: 'Airbus A350-900ULR', terminal: 'T3', gate: 'A07' },
  { flightNumber: 'SQ 211', origin: 'SIN', destination: 'SYD', departureTime: '08:00', arrivalTime: '18:35', aircraft: 'Airbus A380-800', terminal: 'T3', gate: 'A02' },
  { flightNumber: 'SQ 212', origin: 'SYD', destination: 'SIN', departureTime: '20:15', arrivalTime: '02:55', aircraft: 'Airbus A380-800', terminal: 'T3', gate: 'A16' },
  { flightNumber: 'SQ 318', origin: 'SIN', destination: 'LHR', departureTime: '23:55', arrivalTime: '06:25', aircraft: 'Airbus A380-800', terminal: 'T3', gate: 'A04' },
  { flightNumber: 'SQ 317', origin: 'LHR', destination: 'SIN', departureTime: '10:55', arrivalTime: '07:35', aircraft: 'Airbus A380-800', terminal: 'T3', gate: 'A14' },
  { flightNumber: 'SQ 24', origin: 'SIN', destination: 'JFK', departureTime: '21:00', arrivalTime: '06:40', aircraft: 'Boeing 777-300ER', terminal: 'T3', gate: 'A06' },
  { flightNumber: 'SQ 23', origin: 'JFK', destination: 'SIN', departureTime: '09:20', arrivalTime: '17:20', aircraft: 'Boeing 777-300ER', terminal: 'T3', gate: 'A20' },
];

const DAYS: Array<{ date: string; statuses: FlightStatus[] }> = [
  {
    date: '2026-12-23',
    statuses: [
      'landed',
      'boarding',
      'departed',
      'scheduled',
      'delayed',
      'cancelled',
      'landed',
      'boarding',
      'departed',
      'scheduled',
      'delayed',
      'departed',
      'landed',
      'boarding',
      'delayed',
      'scheduled',
      'cancelled',
      'scheduled',
      'scheduled',
      'delayed',
    ],
  },
  {
    date: '2026-12-26',
    statuses: [
      'scheduled',
      'scheduled',
      'scheduled',
      'scheduled',
      'delayed',
      'scheduled',
      'scheduled',
      'scheduled',
      'scheduled',
      'scheduled',
      'delayed',
      'scheduled',
      'cancelled',
      'scheduled',
      'scheduled',
      'delayed',
      'scheduled',
      'scheduled',
      'scheduled',
      'delayed',
    ],
  },
];

function addDays(date: string, days: number): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

export function createSeedFlights(): FlightDTO[] {
  const flights: FlightDTO[] = [];
  let counter = 1;

  for (const day of DAYS) {
    ROUTES.forEach((route, index) => {
      const status = day.statuses[index] ?? 'scheduled';
      const overnight = route.arrivalTime <= route.departureTime;
      const delayMinutes = status === 'delayed' ? 20 + ((index * 7) % 55) : 0;
      const timestamp = `2026-12-20T08:${String(counter % 60).padStart(2, '0')}:00.000Z`;
      flights.push({
        id: `flt_${String(counter).padStart(3, '0')}`,
        flightNumber: route.flightNumber,
        origin: route.origin,
        destination: route.destination,
        departureDate: day.date,
        departureTime: route.departureTime,
        arrivalDate: overnight ? addDays(day.date, 1) : day.date,
        arrivalTime: route.arrivalTime,
        terminal: route.terminal,
        gate: route.gate,
        aircraft: route.aircraft,
        status,
        delayMinutes,
        notifyPassengers: index % 4 !== 0,
        notes:
          status === 'delayed'
            ? 'Late inbound aircraft; passengers notified via WhatsApp.'
            : status === 'cancelled'
              ? 'Cancelled due to schedule adjustment. Rebooking support available.'
              : index % 5 === 0
                ? 'Check gate screens before boarding.'
                : '',
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      counter += 1;
    });
  }

  return flights;
}
