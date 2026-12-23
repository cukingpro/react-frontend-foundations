import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Pencil } from 'lucide-react';
import { FlightForm } from '@/components/flights/flight-form';
import { ForbiddenState } from '@/components/flights/forbidden-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { updateFlightAction } from '@/lib/actions/flights';
import { can } from '@/lib/auth/permissions';
import { requireSession } from '@/lib/auth/session';
import { getFlight } from '@/lib/data/flights';
import { flightToFormValues } from '@/lib/flights/form';

export const metadata: Metadata = {
  title: 'Edit flight',
  description: 'Update an existing Singapore Airlines flight status record.',
};

interface EditFlightPageProps {
  params: Promise<{ id: string }>;
}

function isLikelyFlightId(id: string): boolean {
  return /^flt_[A-Za-z0-9_-]+$/.test(id);
}

export default async function EditFlightPage({ params }: EditFlightPageProps) {
  const { id } = await params;
  const session = await requireSession(`/flights/${id}/edit`);

  if (!can(session.role, 'flight:update')) {
    return (
      <ForbiddenState
        title="You do not have permission to edit flights"
        description="Your viewer account can read flight records but cannot edit them. Sign in as an administrator or operations user to update a flight."
        backHref={`/flights/${id}`}
      />
    );
  }

  if (!isLikelyFlightId(id)) notFound();
  const flight = await getFlight(id);
  if (!flight) notFound();

  const updateAction = updateFlightAction.bind(null, id);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/flights" className="font-medium text-sia-blue hover:underline">
          Flight status
        </Link>
        <ChevronRight aria-hidden="true" className="size-4" />
        <Link href={`/flights/${flight.id}`} className="font-medium text-sia-blue hover:underline">
          {flight.flightNumber}
        </Link>
        <ChevronRight aria-hidden="true" className="size-4" />
        <span aria-current="page" className="font-semibold text-sia-navy">Edit</span>
      </nav>

      <header className="overflow-hidden rounded-3xl border border-border/80 bg-white p-6 shadow-lg shadow-sia-navy/5 sm:p-8">
        <Badge variant="info" className="gap-1">
          <Pencil aria-hidden="true" className="size-3.5" />
          Edit record
        </Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-sia-navy sm:text-3xl">
          Edit flight {flight.flightNumber}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The form is prefilled with the current record. Changes are validated in the browser and
          again on the server before the mock backend is updated.
        </p>
      </header>

      <Card className="shadow-md shadow-sia-navy/5">
        <CardContent className="pt-5 sm:pt-6">
          <FlightForm
            mode="edit"
            defaultValues={flightToFormValues(flight)}
            action={updateAction}
            cancelHref={`/flights/${flight.id}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}
