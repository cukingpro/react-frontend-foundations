import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { buildFlightSearchParams } from '@/lib/flights/search-params';
import type { FlightListQuery, FlightPagination as PaginationData } from '@/lib/flights/types';
import { cn } from '@/lib/utils';

function pageHref(query: FlightListQuery, page: number): string {
  const params = buildFlightSearchParams({ ...query, page });
  return params.toString() ? `/flights?${params.toString()}` : '/flights';
}

export function FlightPagination({
  pagination,
  query,
}: {
  pagination: PaginationData;
  query: FlightListQuery;
}) {
  if (pagination.total === 0) return null;
  const start = (pagination.page - 1) * pagination.pageSize + 1;
  const end = Math.min(pagination.page * pagination.pageSize, pagination.total);
  const hasPrev = pagination.page > 1;
  const hasNext = pagination.page < pagination.totalPages;
  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1).filter(
    (page) =>
      page === 1 ||
      page === pagination.totalPages ||
      Math.abs(page - pagination.page) <= 1,
  );

  return (
    <nav
      aria-label="Flight list pagination"
      className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-white px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing <span className="font-semibold text-sia-navy">{start}</span>–
        <span className="font-semibold text-sia-navy">{end}</span> of{' '}
        <span className="font-semibold text-sia-navy">{pagination.total}</span> flights
      </p>
      <div className="flex items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={pageHref(query, pagination.page - 1)}
            aria-label="Previous page"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'pointer-events-none opacity-45')}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </span>
        )}

        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers.map((page, index) => {
            const previous = pageNumbers[index - 1];
            const showGap = previous !== undefined && page - previous > 1;
            return (
              <span key={page} className="flex items-center gap-1">
                {showGap && <span className="px-1 text-muted-foreground">…</span>}
                <Link
                  href={pageHref(query, page)}
                  aria-label={`Page ${page}`}
                  aria-current={page === pagination.page ? 'page' : undefined}
                  className={cn(
                    buttonVariants({
                      variant: page === pagination.page ? 'default' : 'ghost',
                      size: 'sm',
                    }),
                    'min-w-8 px-2',
                  )}
                >
                  {page}
                </Link>
              </span>
            );
          })}
        </div>

        <span className="px-2 text-sm font-semibold text-sia-navy sm:hidden">
          {pagination.page} / {pagination.totalPages}
        </span>

        {hasNext ? (
          <Link
            href={pageHref(query, pagination.page + 1)}
            aria-label="Next page"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'pointer-events-none opacity-45')}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
