import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Bell,
  Building2,
  CalendarClock,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Pencil,
  Plane,
  Timer,
} from 'lucide-react';
import { DeleteFlightDialog } from '@/components/flights/delete-flight-dialog';
import { FlightStatusBadge } from '@/components/flights/flight-status-badge';
import { LiveStatusPanel } from '@/components/flights/live-status-panel';
import { StatusWorkflow } from '@/components/flights/status-workflow';
import { QueryProvider } from '@/components/providers/query-provider';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { can, roleLabel } from '@/lib/auth/permissions';
import { requireSession } from '@/lib/auth/session';
import { getFlight } from '@/lib/data/flights';
import { getAirport } from '@/lib/flights/constants';
import {
  formatDelay,
  formatFlightDate,
  formatTimestamp,
} from '@/lib/flights/format';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Flight details',
  description: 'View full Singapore Airlines flight information, live status, and role-based actions.',
};

interface FlightDetailPageProps {
  params: Promise<{ id: string }>;
}

function isLikelyFlightId(id: string): boolean {
  return /^flt_[A-Za-z0-9_-]+$/.test(id);
}

export default async function FlightDetailPage({ params }: FlightDetailPageProps) {
  const { id } = await params;
  const session = await requireSession(`/flights/${id}`);

  if (!isLikelyFlightId(id)) notFound();
  const flight = await getFlight(id);
  if (!flight) notFound();

  const canUpdate = can(session.role, 'flight:update');
  const canDelete = can(session.role, 'flight:delete');
  const canStatus = can(session.role, 'flight:status');
  const origin = getAirport(flight.origin);
  const destination = getAirport(flight.destination);
  const flightContext = `${origin.city} (${flight.origin}) → ${destination.city} (${flight.destination}) on ${formatFlightDate(flight.departureDate)}`;
  const hasActions = canUpdate || canDelete || canStatus;

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/flights" className="font-medium text-sia-blue hover:underline">
          Flight status
        </Link>
        <ChevronRight aria-hidden="true" className="size-4" />
        <span aria-current="page" className="font-semibold text-sia-navy">
          {flight.flightNumber}
        </span>
      </nav>

      <header className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-lg shadow-sia-navy/5">
        <div className="bg-gradient-to-r from-sia-deep via-sia-navy to-[#173f9c] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-blue-200 uppercase">
                Flight status record
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {flight.flightNumber}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-blue-100">
                <span className="font-semibold text-white">
                  {origin.code} · {origin.city}
                </span>
                <Plane aria-hidden="true" className="size-4 -rotate-45 text-blue-200" />
                <span className="font-semibold text-white">
                  {destination.code} · {destination.city}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatFlightDate(flight.departureDate)}</span>
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="rounded-full bg-white p-1 shadow-sm">
                <FlightStatusBadge status={flight.status} />
              </div>
              {hasActions ? (
                <div className="flex flex-wrap gap-2">
                  {canUpdate && (
                    <Link
                      href={`/flights/${flight.id}/edit`}
                      className={cn(buttonVariants({ variant: 'secondary' }))}
                    >
                      <Pencil aria-hidden="true" />
                      Edit flight
                    </Link>
                  )}
                  {canDelete && (
                    <DeleteFlightDialog
                      flightId={flight.id}
                      flightNumber={flight.flightNumber}
                      flightContext={flightContext}
                      redirectTo="/flights"
                      size="default"
                    />
                  )}
                </div>
              ) : (
                <p className="text-xs text-blue-100">
                  View-only access · actions are hidden for your role
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Flight information</CardTitle>
              <CardDescription>
                Full record for {flight.flightNumber} from the mock operations backend.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <Plane aria-hidden="true" className="size-3.5" />
                    Aircraft
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">{flight.aircraft}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <MapPin aria-hidden="true" className="size-3.5" />
                    Origin airport
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">
                    {origin.code} · {origin.name}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    {origin.city}, {origin.country}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <MapPin aria-hidden="true" className="size-3.5" />
                    Destination airport
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">
                    {destination.code} · {destination.name}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    {destination.city}, {destination.country}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <CalendarClock aria-hidden="true" className="size-3.5" />
                    Departure
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">
                    {formatFlightDate(flight.departureDate)}
                  </dd>
                  <dd className="text-xs text-muted-foreground">{flight.departureTime}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <CalendarClock aria-hidden="true" className="size-3.5" />
                    Arrival
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">
                    {formatFlightDate(flight.arrivalDate)}
                  </dd>
                  <dd className="text-xs text-muted-foreground">{flight.arrivalTime}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <Building2 aria-hidden="true" className="size-3.5" />
                    Terminal and gate
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">
                    Terminal {flight.terminal} · Gate {flight.gate}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <Clock aria-hidden="true" className="size-3.5" />
                    Status
                  </dt>
                  <dd className="mt-1">
                    <FlightStatusBadge status={flight.status} />
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <Timer aria-hidden="true" className="size-3.5" />
                    Delay
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-sia-navy">
                    {formatDelay(flight.delayMinutes, flight.status)}
                    {flight.delayMinutes > 0 && flight.status !== 'cancelled'
                      ? ` (${flight.delayMinutes} min)`
                      : ''}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <Bell aria-hidden="true" className="size-3.5" />
                    Passenger notifications
                  </dt>
                  <dd className="mt-1">
                    <Badge variant={flight.notifyPassengers ? 'success' : 'outline'}>
                      {flight.notifyPassengers ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-border/80 bg-slate-50/70 p-4">
                <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                  <FileText aria-hidden="true" className="size-3.5" />
                  Operations notes
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sia-navy">
                  {flight.notes || 'No operations notes have been added for this flight.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {canStatus && (
            <Card>
              <CardHeader>
                <CardTitle>Status workflow</CardTitle>
                <CardDescription>
                  Quick status actions for flight {flight.flightNumber}. Cancelling asks for
                  confirmation first.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <StatusWorkflow
                  flightId={flight.id}
                  flightNumber={flight.flightNumber}
                  status={flight.status}
                  delayMinutes={flight.delayMinutes}
                />
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="space-y-4" aria-label="Live status and record metadata">
          <QueryProvider>
            <LiveStatusPanel initialFlight={flight} />
          </QueryProvider>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-semibold text-sia-navy">{session.name}</p>
              <Badge variant="secondary">{roleLabel(session.role)}</Badge>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {hasActions
                  ? 'Actions on this page are shown according to your role and checked again on the server.'
                  : 'Viewers can inspect flight records but cannot edit, delete, cancel, or change status.'}
              </p>
              {canUpdate && (
                <Button asChild variant="outline" size="sm" className="mt-2">
                  <Link href={`/flights/${flight.id}/edit`}>
                    <Pencil aria-hidden="true" />
                    Edit this flight
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Record metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="font-semibold text-sia-navy">Record ID</dt>
                  <dd className="font-mono text-muted-foreground">{flight.id}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-sia-navy">Created</dt>
                  <dd className="text-muted-foreground">{formatTimestamp(flight.createdAt)}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-sia-navy">Last updated</dt>
                  <dd className="text-muted-foreground">{formatTimestamp(flight.updatedAt)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
