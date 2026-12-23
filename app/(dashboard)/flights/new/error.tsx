'use client';

import { RouteError } from '@/components/common/route-error';

export default function NewFlightError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteError reset={reset} title="Could not load the create flight form" />;
}
