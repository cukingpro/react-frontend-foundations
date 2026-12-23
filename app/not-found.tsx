import type { Metadata } from 'next';
import Link from 'next/link';
import { Compass } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="max-w-lg">
        <CardHeader>
          <div className="flex size-12 items-center justify-center rounded-xl bg-sia-blue-soft text-sia-blue">
            <Compass aria-hidden="true" className="size-6" />
          </div>
          <p className="text-xs font-bold tracking-[0.18em] text-sia-blue uppercase">404 · Not found</p>
          <CardTitle>We could not find that page</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The page you requested does not exist or may have moved. Return to the flight status board to keep going.
          </p>
          <Link href="/flights" className={cn(buttonVariants({ variant: 'blue' }))}>
            Back to flight status
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
