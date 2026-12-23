'use client';

import Link from 'next/link';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function RouteError({
  title = 'Something went wrong',
  reset,
  backHref = '/flights',
}: {
  title?: string;
  reset: () => void;
  backHref?: string;
}) {
  return (
    <Card className="mx-auto max-w-xl border-red-200">
      <CardHeader>
        <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-destructive">
          <AlertCircle aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground" role="alert">
          We could not load this page right now. Your data is safe — please try again or return to
          the flight status board.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={reset} variant="blue">
            <RotateCcw aria-hidden="true" />
            Try again
          </Button>
          <Link href={backHref} className={cn(buttonVariants({ variant: 'outline' }))}>
            Back to flight status
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
