'use client';

import { useEffect, useRef, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  AIRPORTS,
  FLIGHT_SORTS,
  FLIGHT_STATUSES,
  PAGE_SIZES,
  type AirportCode,
  type FlightSort,
  type FlightStatus,
  type SearchMode,
  type SortOrder,
} from '@/lib/flights/constants';
import {
  buildFlightSearchParams,
  hasActiveFilters,
} from '@/lib/flights/search-params';
import type { FlightListQuery } from '@/lib/flights/types';
import { cn } from '@/lib/utils';

const SEARCH_DEBOUNCE_MS = 350;

export function FlightFilters({ query }: { query: FlightListQuery }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const lastPushedSearchRef = useRef<string | null>(null);

  // Keep the uncontrolled search input in sync with URL changes coming from
  // Back/Forward or pagination without storing a duplicate query in React state.
  useEffect(() => {
    if (lastPushedSearchRef.current === query.q) {
      lastPushedSearchRef.current = null;
      return;
    }
    const input = searchInputRef.current;
    if (input && input.value.trim() !== query.q) {
      input.value = query.q;
    }
  }, [query.q]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  function currentSearchValue(): string {
    return (searchInputRef.current?.value ?? query.q).trim();
  }

  function clearDebounce() {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }

  function navigate(nextQuery: FlightListQuery) {
    clearDebounce();
    const params = buildFlightSearchParams(nextQuery);
    const href = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  function applyPatch(patch: Partial<FlightListQuery>) {
    navigate({
      ...query,
      q: currentSearchValue(),
      page: 1,
      ...patch,
    });
  }

  function flushSearch() {
    const trimmed = currentSearchValue();
    if (trimmed === query.q) return;
    lastPushedSearchRef.current = trimmed;
    navigate({ ...query, q: trimmed, page: 1 });
  }

  function scheduleSearch(value: string) {
    clearDebounce();
    debounceTimerRef.current = window.setTimeout(() => {
      const trimmed = value.trim();
      if (trimmed === query.q) return;
      lastPushedSearchRef.current = trimmed;
      navigate({ ...query, q: trimmed, page: 1 });
    }, SEARCH_DEBOUNCE_MS);
  }

  function clearFilters() {
    clearDebounce();
    lastPushedSearchRef.current = null;
    if (searchInputRef.current) searchInputRef.current.value = '';
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  }

  const filtersActive = hasActiveFilters(query);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        flushSearch();
      }}
      className="space-y-4"
      aria-label="Search and filter flights"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Search by"
          className="inline-flex rounded-full bg-muted p-1"
        >
          {(
            [
              { value: 'route', label: 'Route' },
              { value: 'flight', label: 'Flight number' },
            ] as Array<{ value: SearchMode; label: string }>
          ).map((option) => {
            const active = query.mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => applyPatch({ mode: option.value, page: 1 })}
                className={cn(
                  'cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold tracking-wide uppercase transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  active
                    ? 'bg-sia-blue text-white shadow-sm'
                    : 'text-muted-foreground hover:text-sia-navy',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <span aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {isPending && <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />}
          {isPending ? 'Updating results…' : 'Search updates automatically'}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-12">
        <div className="space-y-1.5 xl:col-span-4">
          <Label htmlFor="flight-search">
            {query.mode === 'flight' ? 'Flight number' : 'Search route or city'}
          </Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchInputRef}
              id="flight-search"
              type="search"
              defaultValue={query.q}
              onChange={(event) => scheduleSearch(event.target.value)}
              placeholder={
                query.mode === 'flight'
                  ? 'Try SQ 186'
                  : 'Try SGN, Singapore, or London'
              }
              className="pl-9"
              maxLength={80}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="space-y-1.5 xl:col-span-2">
          <Label htmlFor="filter-status">Status</Label>
          <NativeSelect
            id="filter-status"
            value={query.status}
            onChange={(event) =>
              applyPatch({ status: event.target.value as FlightStatus | 'all', page: 1 })
            }
          >
            <option value="all">All statuses</option>
            {FLIGHT_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5 xl:col-span-2">
          <Label htmlFor="filter-origin">From</Label>
          <NativeSelect
            id="filter-origin"
            value={query.origin}
            onChange={(event) =>
              applyPatch({ origin: event.target.value as AirportCode | '', page: 1 })
            }
          >
            <option value="">Any origin</option>
            {AIRPORTS.map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.code} · {airport.city}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5 xl:col-span-2">
          <Label htmlFor="filter-destination">To</Label>
          <NativeSelect
            id="filter-destination"
            value={query.destination}
            onChange={(event) =>
              applyPatch({ destination: event.target.value as AirportCode | '', page: 1 })
            }
          >
            <option value="">Any destination</option>
            {AIRPORTS.map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.code} · {airport.city}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5 xl:col-span-2">
          <Label htmlFor="filter-date">Departure date</Label>
          <Input
            id="filter-date"
            type="date"
            value={query.departureDate}
            onChange={(event) =>
              applyPatch({ departureDate: event.target.value, page: 1 })
            }
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-12 xl:items-end">
        <div className="space-y-1.5 xl:col-span-3">
          <Label htmlFor="filter-sort">Sort by</Label>
          <NativeSelect
            id="filter-sort"
            value={query.sort}
            onChange={(event) =>
              applyPatch({ sort: event.target.value as FlightSort, page: 1 })
            }
          >
            {FLIGHT_SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.label}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5 xl:col-span-2">
          <Label htmlFor="filter-order">Direction</Label>
          <NativeSelect
            id="filter-order"
            value={query.order}
            onChange={(event) =>
              applyPatch({ order: event.target.value as SortOrder, page: 1 })
            }
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </NativeSelect>
        </div>

        <div className="space-y-1.5 xl:col-span-2">
          <Label htmlFor="filter-page-size">Rows per page</Label>
          <NativeSelect
            id="filter-page-size"
            value={String(query.pageSize)}
            onChange={(event) =>
              applyPatch({ pageSize: Number.parseInt(event.target.value, 10), page: 1 })
            }
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="flex items-end xl:col-span-5 xl:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            disabled={!filtersActive}
          >
            <RotateCcw aria-hidden="true" />
            Clear filters
          </Button>
        </div>
      </div>
    </form>
  );
}
