import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Flight not found',
};

export default function FlightNotFound() {
  return (
    <Card className="mx-auto max-w-xl border-dashed">
      <CardHeader>
        <div className="flex size-12 items-center justify-center rounded-xl bg-sia-blue-soft text-sia-blue">
          <SearchX aria-hidden="true" className="size-6" />
        </div>
        <p className="text-xs font-bold tracking-[0.18em] text-sia-blue uppercase">404 · Not found</p>
        <CardTitle>Flight not found</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          This flight record does not exist or may have been deleted. The identifier in the URL
          may also be invalid.
        </p>
        <Link href="/flights" className={cn(buttonVariants({ variant: 'blue' }))}>
          Back to flight status
        </Link>
      </CardContent>
    </Card>
  );
}
