import { describe, expect, it } from 'vitest';
import { parseFilters, serializeFilters, withFilters } from './filters';

const defaults = {
  q: '',
  status: 'all',
  sort: 'createdAt',
  order: 'desc',
  page: 1,
};

describe('parseFilters', () => {
  it('uses defaults for missing and invalid values', () => {
    expect(parseFilters(new URLSearchParams())).toEqual(defaults);
    expect(
      parseFilters(
        new URLSearchParams('status=other&sort=password&order=up&page=-5'),
      ),
    ).toEqual(defaults);
  });

  it.each(['0', '2.9', 'Infinity', '1e2', '1000000000000000000000'])(
    'rejects page=%s',
    (page) => {
      expect(parseFilters(new URLSearchParams({ page })).page).toBe(1);
    },
  );

  it('parses and trims valid values independently', () => {
    expect(
      parseFilters(
        new URLSearchParams(
          'q=%20C%2B%2B%20&status=draft&sort=price&order=asc&page=12',
        ),
      ),
    ).toEqual({
      q: 'C++',
      status: 'draft',
      sort: 'price',
      order: 'asc',
      page: 12,
    });
  });
});

describe('serializeFilters', () => {
  it('omits defaults and round trips encoded non-default values', () => {
    expect(
      serializeFilters(parseFilters(new URLSearchParams())).toString(),
    ).toBe('');
    const filters = parseFilters(
      new URLSearchParams('q=React+%26+TypeScript&status=published&page=2'),
    );
    const params = serializeFilters(filters);
    expect(params.toString()).toBe(
      'q=React+%26+TypeScript&status=published&page=2',
    );
    expect(parseFilters(params)).toEqual(filters);
  });

  it('does not mutate the current params and preserves unrelated values', () => {
    const current = new URLSearchParams(
      'ref=demo&ref=other&status=draft&page=4',
    );
    const updated = withFilters(current, { status: 'all' });
    expect(updated.toString()).toBe('ref=demo&ref=other');
    expect(current.get('page')).toBe('4');
    expect(withFilters(current, { page: 2 }).get('status')).toBe('draft');
  });
});
