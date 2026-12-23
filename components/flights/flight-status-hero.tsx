import Link from 'next/link';
import { Radio } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const TABS = ['Book trips', 'Manage booking', 'Check in', 'Flight status', 'Flight schedule'];

export function FlightStatusHero({
  title = 'Track real-time flight information',
  description = 'Search Singapore Airlines flight status by route or flight number, review operational details, and keep the schedule up to date.',
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section aria-labelledby="flight-status-heading" className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-lg shadow-sia-navy/5">
      <div className="siak-tab-strip flex items-stretch overflow-x-auto text-[11px] font-bold tracking-[0.08em] whitespace-nowrap text-white/80 uppercase sm:text-xs">
        {TABS.map((tab) => {
          const isActive = tab === 'Flight status';
          return isActive ? (
            <Link
              key={tab}
              href="/flights"
              aria-current="page"
              className="flex flex-1 items-center justify-center bg-white px-5 py-4 text-sia-navy"
            >
              {tab}
            </Link>
          ) : (
            <span
              key={tab}
              aria-disabled="true"
              title="Demo screen: only Flight status is interactive"
              className="flex flex-1 cursor-default items-center justify-center px-5 py-4 opacity-80"
            >
              {tab}
            </span>
          );
        })}
      </div>
      <div className="flex flex-col gap-4 p-5 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 id="flight-status-heading" className="text-2xl font-extrabold tracking-tight text-balance text-sia-navy sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {description}
          </p>
        </div>
        <Badge variant="info" className="gap-1.5 self-start px-3 py-1.5 lg:self-auto">
          <Radio aria-hidden="true" className="size-3.5" />
          Live operations board
        </Badge>
      </div>
    </section>
  );
}
