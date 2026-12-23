export const AIRPORTS = [
  {
    code: 'SGN',
    city: 'Ho Chi Minh City',
    name: 'Tan Son Nhat International Airport',
    country: 'Vietnam',
  },
  {
    code: 'SIN',
    city: 'Singapore',
    name: 'Changi Airport',
    country: 'Singapore',
  },
  {
    code: 'HAN',
    city: 'Hanoi',
    name: 'Noi Bai International Airport',
    country: 'Vietnam',
  },
  {
    code: 'DAD',
    city: 'Da Nang',
    name: 'Da Nang International Airport',
    country: 'Vietnam',
  },
  {
    code: 'BKK',
    city: 'Bangkok',
    name: 'Suvarnabhumi Airport',
    country: 'Thailand',
  },
  {
    code: 'KUL',
    city: 'Kuala Lumpur',
    name: 'Kuala Lumpur International Airport',
    country: 'Malaysia',
  },
  {
    code: 'HKG',
    city: 'Hong Kong',
    name: 'Hong Kong International Airport',
    country: 'Hong Kong',
  },
  {
    code: 'NRT',
    city: 'Tokyo',
    name: 'Narita International Airport',
    country: 'Japan',
  },
  {
    code: 'ICN',
    city: 'Seoul',
    name: 'Incheon International Airport',
    country: 'South Korea',
  },
  {
    code: 'TPE',
    city: 'Taipei',
    name: 'Taoyuan International Airport',
    country: 'Taiwan',
  },
  {
    code: 'MNL',
    city: 'Manila',
    name: 'Ninoy Aquino International Airport',
    country: 'Philippines',
  },
  {
    code: 'CGK',
    city: 'Jakarta',
    name: 'Soekarno-Hatta International Airport',
    country: 'Indonesia',
  },
  {
    code: 'DEL',
    city: 'Delhi',
    name: 'Indira Gandhi International Airport',
    country: 'India',
  },
  {
    code: 'SYD',
    city: 'Sydney',
    name: 'Sydney Kingsford Smith Airport',
    country: 'Australia',
  },
  {
    code: 'MEL',
    city: 'Melbourne',
    name: 'Melbourne Airport',
    country: 'Australia',
  },
  {
    code: 'PER',
    city: 'Perth',
    name: 'Perth Airport',
    country: 'Australia',
  },
  {
    code: 'LHR',
    city: 'London',
    name: 'Heathrow Airport',
    country: 'United Kingdom',
  },
  {
    code: 'CDG',
    city: 'Paris',
    name: 'Charles de Gaulle Airport',
    country: 'France',
  },
  {
    code: 'JFK',
    city: 'New York',
    name: 'John F. Kennedy International Airport',
    country: 'United States',
  },
  {
    code: 'SFO',
    city: 'San Francisco',
    name: 'San Francisco International Airport',
    country: 'United States',
  },
] as const;

export type AirportCode = (typeof AIRPORTS)[number]['code'];

export const AIRPORT_CODES = AIRPORTS.map((airport) => airport.code) as [
  AirportCode,
  ...AirportCode[],
];

export const FLIGHT_STATUSES = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'boarding', label: 'Boarding' },
  { value: 'departed', label: 'Departed' },
  { value: 'landed', label: 'Landed' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

export type FlightStatus = (typeof FLIGHT_STATUSES)[number]['value'];

export const FLIGHT_STATUS_VALUES = FLIGHT_STATUSES.map((status) => status.value) as [
  FlightStatus,
  ...FlightStatus[],
];

export const TERMINALS = ['T1', 'T2', 'T3', 'T4'] as const;
export type Terminal = (typeof TERMINALS)[number];

export const AIRCRAFT_TYPES = [
  'Airbus A350-900',
  'Airbus A350-900ULR',
  'Airbus A380-800',
  'Boeing 777-300ER',
  'Boeing 787-10',
] as const;

export type AircraftType = (typeof AIRCRAFT_TYPES)[number];

export const FLIGHT_SORTS = [
  { value: 'departureDate', label: 'Departure date' },
  { value: 'flightNumber', label: 'Flight number' },
  { value: 'destination', label: 'Destination' },
  { value: 'status', label: 'Status' },
] as const;

export type FlightSort = (typeof FLIGHT_SORTS)[number]['value'];
export const FLIGHT_SORT_VALUES = FLIGHT_SORTS.map((sort) => sort.value) as [
  FlightSort,
  ...FlightSort[],
];

export type SortOrder = 'asc' | 'desc';
export type SearchMode = 'route' | 'flight';

export const PAGE_SIZES = [8, 12, 20] as const;
export const DEFAULT_PAGE_SIZE = 8;

export function getAirport(code: AirportCode) {
  return AIRPORTS.find((airport) => airport.code === code) ?? AIRPORTS[0];
}

export function getStatusLabel(status: FlightStatus): string {
  return FLIGHT_STATUSES.find((item) => item.value === status)?.label ?? status;
}

export interface StatusTransition {
  status: FlightStatus;
  label: string;
  destructive?: boolean;
}

export function getStatusTransitions(status: FlightStatus): StatusTransition[] {
  switch (status) {
    case 'scheduled':
      return [
        { status: 'boarding', label: 'Mark as boarding' },
        { status: 'cancelled', label: 'Cancel flight', destructive: true },
      ];
    case 'boarding':
      return [
        { status: 'departed', label: 'Mark as departed' },
        { status: 'cancelled', label: 'Cancel flight', destructive: true },
      ];
    case 'delayed':
      return [
        { status: 'boarding', label: 'Mark as boarding' },
        { status: 'cancelled', label: 'Cancel flight', destructive: true },
      ];
    case 'departed':
      return [{ status: 'landed', label: 'Mark as landed' }];
    case 'landed':
      return [];
    case 'cancelled':
      return [{ status: 'scheduled', label: 'Restore schedule' }];
  }
}
