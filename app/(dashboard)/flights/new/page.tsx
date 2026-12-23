import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import { FlightForm } from '@/components/flights/flight-form';
import { ForbiddenState } from '@/components/flights/forbidden-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { createFlightAction } from '@/lib/actions/flights';
import { can } from '@/lib/auth/permissions';
import { requireSession } from '@/lib/auth/session';
import { DEFAULT_FLIGHT_VALUES } from '@/lib/flights/schema';

export const metadata: Metadata = {
  title: 'Create flight',
  description: 'Add a new Singapore Airlines flight status record with validated operational details.',
};

export default async function NewFlightPage() {
  const session = await requireSession('/flights/new');

  if (!can(session.role, 'flight:create')) {
    return (
      <ForbiddenState
        title="You do not have permission to create flights"
        description="Your viewer account can browse the flight status board but cannot create new flight records. Sign in as an administrator or operations user to add a flight."
      />
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const defaultValues = {
    ...DEFAULT_FLIGHT_VALUES,
    departureDate: today,
    arrivalDate: today,
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/flights" className="font-medium text-sia-blue hover:underline">
          Flight status
        </Link>
        <ChevronRight aria-hidden="true" className="size-4" />
        <span aria-current="page" className="font-semibold text-sia-navy">New flight</span>
      </nav>

      <header className="overflow-hidden rounded-3xl border border-border/80 bg-white p-6 shadow-lg shadow-sia-navy/5 sm:p-8">
        <Badge variant="info" className="gap-1">
          <Plus aria-hidden="true" className="size-3.5" />
          New record
        </Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-sia-navy sm:text-3xl">
          Create a flight
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Enter the schedule and operational details. Required fields and business rules are
          checked in the browser with Zod and validated again on the server before saving.
        </p>
      </header>

      <Card className="shadow-md shadow-sia-navy/5">
        <CardContent className="pt-5 sm:pt-6">
          <FlightForm
            mode="create"
            defaultValues={defaultValues}
            action={createFlightAction}
            cancelHref="/flights"
          />
        </CardContent>
      </Card>
    </div>
  );
}
