import { describe, expect, it } from 'vitest';
import {
  buildFlightSearchParams,
  hasActiveFilters,
  parseFlightSearchParams,
} from './search-params';

describe('parseFlightSearchParams', () => {
  it('returns safe defaults for empty or missing values', () => {
    expect(parseFlightSearchParams({})).toEqual({
      q: '',
      mode: 'route',
      status: 'all',
      origin: '',
      destination: '',
      departureDate: '',
      sort: 'departureDate',
      order: 'asc',
      page: 1,
      pageSize: 8,
    });
  });

  it('parses valid URL state', () => {
    const params = new URLSearchParams({
      q: '  Singapore  ',
      mode: 'flight',
      status: 'delayed',
      origin: 'sgn',
      destination: 'sin',
      departureDate: '2026-12-23',
      sort: 'flightNumber',
      order: 'desc',
      page: '3',
      pageSize: '12',
    });
    expect(parseFlightSearchParams(params)).toEqual({
      q: 'Singapore',
      mode: 'flight',
      status: 'delayed',
      origin: 'SGN',
      destination: 'SIN',
      departureDate: '2026-12-23',
      sort: 'flightNumber',
      order: 'desc',
      page: 3,
      pageSize: 12,
    });
  });

  it('falls back to defaults for invalid values without crashing', () => {
    const parsed = parseFlightSearchParams({
      q: ['A'.repeat(120)],
      mode: 'train',
      status: 'lost',
      origin: 'ZZZ',
      destination: 'XXX',
      departureDate: '2026-02-31',
      sort: 'random',
      order: 'sideways',
      page: '-4',
      pageSize: '999',
    });
    expect(parsed.q).toHaveLength(80);
    expect(parsed.mode).toBe('route');
    expect(parsed.status).toBe('all');
    expect(parsed.origin).toBe('');
    expect(parsed.destination).toBe('');
    expect(parsed.departureDate).toBe('');
    expect(parsed.sort).toBe('departureDate');
    expect(parsed.order).toBe('asc');
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(8);
  });

  it('treats non-numeric page values as page 1', () => {
    expect(parseFlightSearchParams({ page: 'abc' }).page).toBe(1);
    expect(parseFlightSearchParams({ page: '0' }).page).toBe(1);
    expect(parseFlightSearchParams({ page: '2.5' }).page).toBe(1);
  });
});

describe('buildFlightSearchParams', () => {
  it('omits default values and round-trips non-default state', () => {
    const defaults = parseFlightSearchParams({});
    expect(buildFlightSearchParams(defaults).toString()).toBe('');

    const query = parseFlightSearchParams({
      q: 'SQ 186',
      mode: 'flight',
      status: 'boarding',
      origin: 'SGN',
      sort: 'destination',
      order: 'desc',
      page: '2',
      pageSize: '20',
    });
    const params = buildFlightSearchParams(query);
    expect(params.get('q')).toBe('SQ 186');
    expect(params.get('mode')).toBe('flight');
    expect(params.get('status')).toBe('boarding');
    expect(params.get('page')).toBe('2');
    expect(params.get('pageSize')).toBe('20');
    expect(parseFlightSearchParams(params)).toEqual(query);
  });

  it('detects active filters', () => {
    expect(hasActiveFilters(parseFlightSearchParams({}))).toBe(false);
    expect(hasActiveFilters(parseFlightSearchParams({ q: 'SIN' }))).toBe(true);
    expect(hasActiveFilters(parseFlightSearchParams({ status: 'landed' }))).toBe(true);
    expect(hasActiveFilters(parseFlightSearchParams({ page: '3', sort: 'status' }))).toBe(
      false,
    );
  });
});
