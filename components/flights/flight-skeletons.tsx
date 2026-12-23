import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function FlightSummarySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7" aria-hidden="true">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="rounded-2xl border border-border/80 bg-white p-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-7 w-10" />
        </div>
      ))}
    </div>
  );
}

export function FlightTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-sm"
    >
      <span className="sr-only">Loading flight status board…</span>
      <div className="flex gap-4 border-b border-border bg-slate-50/90 px-4 py-3">
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} className="h-3 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-border/70">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-4 py-4">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 flex-1" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-8 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FlightListSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading flight status page…</span>
      <Skeleton className="h-48 rounded-3xl" />
      <FlightSummarySkeleton />
      <Card className="p-5 sm:p-6">
        <Skeleton className="h-8 w-56 rounded-full" />
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
        <div className="mt-4 flex justify-end">
          <Skeleton className="h-10 w-32" />
        </div>
      </Card>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-9 w-36" />
        </div>
        <FlightTableSkeleton rows={6} />
        <Skeleton className="h-14 rounded-2xl" />
      </div>
    </div>
  );
}

export function FlightDetailSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading flight details…</span>
      <Skeleton className="h-44 rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="space-y-5 p-6">
          <div className="flex justify-between">
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-7 w-28 rounded-full" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-32" />
              </div>
            ))}
          </div>
          <Skeleton className="h-24 w-full" />
        </Card>
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function FlightFormSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading flight form…</span>
      <Skeleton className="h-40 rounded-3xl" />
      <Card className="space-y-6 p-6">
        <Skeleton className="h-5 w-36" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-28 w-full" />
        <div className="flex justify-end gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-36" />
        </div>
      </Card>
    </div>
  );
}
