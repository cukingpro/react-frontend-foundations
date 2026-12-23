'use client';

import { RouteError } from '@/components/common/route-error';

export default function FlightDetailError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteError reset={reset} title="Could not load this flight" />;
}
