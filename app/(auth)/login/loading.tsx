import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginLoading() {
  return (
    <div className="w-full max-w-md" role="status" aria-busy="true">
      <span className="sr-only">Loading sign in form…</span>
      <Card className="space-y-5 p-6 shadow-xl shadow-sia-navy/5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-36 w-full rounded-xl" />
      </Card>
    </div>
  );
}
