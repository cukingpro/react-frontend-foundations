import Link from 'next/link';
import { Eye, Pencil, Plane } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { can, type Role } from '@/lib/auth/permissions';
import { getAirport } from '@/lib/flights/constants';
import {
  formatDelay,
  formatFlightDate,
  formatFlightDateCompact,
} from '@/lib/flights/format';
import type { FlightDTO } from '@/lib/flights/types';
import { cn } from '@/lib/utils';
import { DeleteFlightDialog } from './delete-flight-dialog';
import { FlightStatusBadge } from './flight-status-badge';

export function FlightTable({ flights, role }: { flights: FlightDTO[]; role: Role }) {
  const canUpdate = can(role, 'flight:update');
  const canDelete = can(role, 'flight:delete');

  return (
    <div className="overflow-x-auto rounded-2xl border border-border/80 bg-white shadow-sm">
      <table className="w-full min-w-[940px] text-left text-sm">
        <caption className="sr-only">
          Singapore Airlines flights matching the current filters, including route, schedule,
          status, and role-based actions.
        </caption>
        <thead className="border-b border-border bg-slate-50/90 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="px-4 py-3">Flight</th>
            <th scope="col" className="px-4 py-3">Route</th>
            <th scope="col" className="px-4 py-3">Departure</th>
            <th scope="col" className="px-4 py-3">Arrival</th>
            <th scope="col" className="px-4 py-3">Terminal · Gate</th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {flights.map((flight) => {
            const origin = getAirport(flight.origin);
            const destination = getAirport(flight.destination);
            return (
              <tr key={flight.id} className="align-middle transition-colors hover:bg-slate-50/70">
                <th scope="row" className="px-4 py-3.5 text-left font-semibold text-sia-navy">
                  <Link
                    href={`/flights/${flight.id}`}
                    className="rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {flight.flightNumber}
                  </Link>
                  <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                    {flight.aircraft}
                  </p>
                </th>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 font-bold text-sia-navy">
                    <span>{flight.origin}</span>
                    <Plane aria-hidden="true" className="size-3.5 -rotate-45 text-sia-blue" />
                    <span>{flight.destination}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {origin.city} → {destination.city}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-sia-navy">
                    {formatFlightDateCompact(flight.departureDate)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{flight.departureTime}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-sia-navy">
                    {formatFlightDateCompact(flight.arrivalDate)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{flight.arrivalTime}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-sia-navy">{flight.terminal}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Gate {flight.gate}</p>
                </td>
                <td className="px-4 py-3.5">
                  <FlightStatusBadge status={flight.status} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDelay(flight.delayMinutes, flight.status)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/flights/${flight.id}`}
                      aria-label={`View flight ${flight.flightNumber}`}
                      className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                    >
                      <Eye aria-hidden="true" />
                      View
                    </Link>
                    {canUpdate && (
                      <Link
                        href={`/flights/${flight.id}/edit`}
                        aria-label={`Edit flight ${flight.flightNumber}`}
                        className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Link>
                    )}
                    {canDelete && (
                      <DeleteFlightDialog
                        flightId={flight.id}
                        flightNumber={flight.flightNumber}
                        flightContext={`${origin.city} (${flight.origin}) → ${destination.city} (${flight.destination}) on ${formatFlightDate(flight.departureDate)}`}
                      />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
