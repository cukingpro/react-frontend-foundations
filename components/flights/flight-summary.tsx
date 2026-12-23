import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  FLIGHT_STATUSES,
  type FlightStatus,
} from '@/lib/flights/constants';
import { buildFlightSearchParams } from '@/lib/flights/search-params';
import type { FlightListQuery, FlightSummary as FlightSummaryData } from '@/lib/flights/types';
import { STATUS_DOT_CLASS } from './flight-status-badge';

export function FlightSummary({
  summary,
  query,
}: {
  summary: FlightSummaryData;
  query: FlightListQuery;
}) {
  const cards: Array<{
    key: 'all' | FlightStatus;
    label: string;
    count: number;
    dot?: string;
  }> = [
    { key: 'all', label: 'All flights', count: summary.total },
    ...FLIGHT_STATUSES.map((status) => ({
      key: status.value,
      label: status.label,
      count: summary.byStatus[status.value],
      dot: STATUS_DOT_CLASS[status.value],
    })),
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7" aria-label="Flight counts by status">
      {cards.map((card) => {
        const isActive = query.status === card.key;
        const params = buildFlightSearchParams({
          ...query,
          status: card.key,
          page: 1,
        });
        const href = params.toString() ? `/flights?${params.toString()}` : '/flights';
        return (
          <Link
            key={card.key}
            href={href}
            scroll={false}
            aria-current={isActive ? 'true' : undefined}
            className={cn(
              'group rounded-2xl border bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-sia-blue/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              isActive ? 'border-sia-blue ring-2 ring-sia-blue/20' : 'border-border/80',
            )}
          >
            <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {card.dot && <span aria-hidden="true" className={cn('size-2 rounded-full', card.dot)} />}
              {card.label}
            </span>
            <span className="mt-2 block text-2xl font-extrabold text-sia-navy">{card.count}</span>
          </Link>
        );
      })}
    </div>
  );
}
