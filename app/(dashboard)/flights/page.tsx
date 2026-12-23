import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Download, Plus, SlidersHorizontal } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FlightEmptyState } from '@/components/flights/flight-empty-state';
import { FlightFilters } from '@/components/flights/flight-filters';
import { FlightPagination } from '@/components/flights/flight-pagination';
import {
  FlightSummarySkeleton,
  FlightTableSkeleton,
} from '@/components/flights/flight-skeletons';
import { FlightStatusHero } from '@/components/flights/flight-status-hero';
import { FlightSummary as FlightSummaryView } from '@/components/flights/flight-summary';
import { FlightTable } from '@/components/flights/flight-table';
import { can, type Role } from '@/lib/auth/permissions';
import { requireSession } from '@/lib/auth/session';
import { getFlightSummary, listFlights } from '@/lib/data/flights';
import {
  buildFlightSearchParams,
  hasActiveFilters,
  parseFlightSearchParams,
} from '@/lib/flights/search-params';
import type { FlightListQuery } from '@/lib/flights/types';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Flight status',
  description:
    'Search, filter, sort, and manage Singapore Airlines flight status records with role-based actions.',
};

interface FlightsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function FlightsPage({ searchParams }: FlightsPageProps) {
  const session = await requireSession('/flights');
  const rawParams = await searchParams;
  const query = parseFlightSearchParams(rawParams);
  const canCreate = can(session.role, 'flight:create');
  const canExport = can(session.role, 'flight:export');
  const exportParams = buildFlightSearchParams({ ...query, page: 1 });
  const exportHref = exportParams.toString()
    ? `/api/flights/export?${exportParams.toString()}`
    : '/api/flights/export';
  const queryKey = buildFlightSearchParams(query).toString();

  return (
    <div className="space-y-6">
      <FlightStatusHero />

      <section aria-label="Flight counts by status">
        <Suspense fallback={<FlightSummarySkeleton />}>
          <FlightSummarySection query={query} />
        </Suspense>
      </section>

      <Card className="shadow-md shadow-sia-navy/5">
        <CardHeader className="border-b border-border/70 pb-4">
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal aria-hidden="true" className="size-4 text-sia-blue" />
            Find a flight
          </CardTitle>
          <CardDescription>
            Search by route or flight number. Search, filters, sorting, and pagination are stored
            in the URL so they survive refresh, sharing, and Back/Forward navigation.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <FlightFilters query={query} />
        </CardContent>
      </Card>

      <section aria-labelledby="flights-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="flights-heading" className="text-xl font-bold tracking-tight text-sia-navy">
              Flight status board
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Results are fetched and paginated on the mock backend through the typed server data
              layer.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canExport && (
              <a href={exportHref} className={cn(buttonVariants({ variant: 'outline' }))}>
                <Download aria-hidden="true" />
                Export CSV
              </a>
            )}
            {canCreate && (
              <Link href="/flights/new" className={cn(buttonVariants({ variant: 'blue' }))}>
                <Plus aria-hidden="true" />
                New flight
              </Link>
            )}
          </div>
        </div>

        <Suspense
          key={queryKey}
          fallback={<FlightTableSkeleton rows={Math.min(query.pageSize, 8)} />}
        >
          <FlightListSection query={query} role={session.role} />
        </Suspense>
      </section>
    </div>
  );
}

async function FlightSummarySection({ query }: { query: FlightListQuery }) {
  const summary = await getFlightSummary(query);
  return <FlightSummaryView summary={summary} query={query} />;
}

async function FlightListSection({
  query,
  role,
}: {
  query: FlightListQuery;
  role: Role;
}) {
  const result = await listFlights(query);
  if (result.items.length === 0) {
    return (
      <FlightEmptyState
        hasFilters={hasActiveFilters(query)}
        canCreate={can(role, 'flight:create')}
      />
    );
  }
  return (
    <div className="space-y-4">
      <FlightTable flights={result.items} role={role} />
      <FlightPagination pagination={result.pagination} query={query} />
    </div>
  );
}
