import Link from 'next/link';
import { SearchX, Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function FlightEmptyState({
  hasFilters,
  canCreate,
}: {
  hasFilters: boolean;
  canCreate: boolean;
}) {
  return (
    <Card className="border-dashed">
      <CardHeader className="items-center text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-sia-blue-soft text-sia-blue">
          <SearchX aria-hidden="true" className="size-6" />
        </div>
        <CardTitle>{hasFilters ? 'No flights match these filters' : 'No flights scheduled yet'}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-md text-sm text-muted-foreground">
          {hasFilters
            ? 'Try a different search term, status, airport, or departure date. You can also clear all filters to see the full board.'
            : 'Create the first flight record to start tracking status updates on the board.'}
        </p>
        {hasFilters ? (
          <Link href="/flights" className={cn(buttonVariants({ variant: 'blue' }))}>
            Clear filters
          </Link>
        ) : canCreate ? (
          <Link href="/flights/new" className={cn(buttonVariants({ variant: 'blue' }))}>
            <Plus aria-hidden="true" />
            Create flight
          </Link>
        ) : (
          <p className="text-xs text-muted-foreground">
            Contact an administrator or operations user to add flights.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
