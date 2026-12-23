'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, RefreshCw, Radio, WifiOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDelay, formatTimestamp } from '@/lib/flights/format';
import type { FlightDTO } from '@/lib/flights/types';
import { FlightStatusBadge } from './flight-status-badge';

interface LiveStatusResponse {
  flight: FlightDTO;
  fetchedAt: string;
}

class LiveStatusError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'LiveStatusError';
  }
}

async function fetchLiveStatus(flightId: string): Promise<LiveStatusResponse> {
  const response = await fetch(`/api/flights/${encodeURIComponent(flightId)}/status`, {
    cache: 'no-store',
  });
  if (response.status === 404) {
    throw new LiveStatusError('This flight is no longer available.', 404);
  }
  if (response.status === 401) {
    throw new LiveStatusError('Your session expired. Sign in again to refresh live status.', 401);
  }
  if (!response.ok) {
    throw new LiveStatusError('Live status is temporarily unavailable.', response.status);
  }
  return (await response.json()) as LiveStatusResponse;
}

export function LiveStatusPanel({ initialFlight }: { initialFlight: FlightDTO }) {
  const { data, isFetching, isError, error, refetch } = useQuery<
    LiveStatusResponse,
    Error
  >({
    queryKey: ['flight-status', initialFlight.id],
    queryFn: () => fetchLiveStatus(initialFlight.id),
    initialData: {
      flight: initialFlight,
      fetchedAt: initialFlight.updatedAt,
    },
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });

  const flight = data.flight;

  return (
    <Card className="border-sia-blue/25 bg-gradient-to-br from-white to-sia-blue-soft/40">
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Radio aria-hidden="true" className="size-4 text-sia-blue" />
            Live status
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Auto-refreshes every 15 seconds while this tab is open.
          </p>
        </div>
        <Badge variant="info" className="gap-1">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${isFetching ? 'animate-pulse bg-sia-blue' : 'bg-emerald-500'}`}
          />
          {isFetching ? 'Syncing…' : 'Live'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2">
            <FlightStatusBadge status={flight.status} />
            <span className="text-sm font-semibold text-sia-navy">
              {formatDelay(flight.delayMinutes, flight.status)}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            {isFetching ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <RefreshCw aria-hidden="true" />
            )}
            Refresh now
          </Button>
        </div>
        <dl className="grid grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-sia-navy">Last flight update</dt>
            <dd>{formatTimestamp(flight.updatedAt)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-sia-navy">Last checked</dt>
            <dd>{formatTimestamp(data.fetchedAt)}</dd>
          </div>
        </dl>
        {isError && (
          <Alert variant="destructive">
            <WifiOff aria-hidden="true" className="mt-0.5 size-4" />
            <div>
              <AlertTitle>Could not refresh live status</AlertTitle>
              <AlertDescription className="mt-1 flex flex-wrap items-center gap-2">
                <span>{error instanceof Error ? error.message : 'Please try again.'}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void refetch()}
                >
                  Try again
                </Button>
              </AlertDescription>
            </div>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
