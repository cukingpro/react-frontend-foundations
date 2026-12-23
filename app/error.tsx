'use client';

import { RouteError } from '@/components/common/route-error';

export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <RouteError reset={reset} title="Something went wrong" />
    </main>
  );
}
