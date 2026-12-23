'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import {
  AIRCRAFT_TYPES,
  AIRPORTS,
  FLIGHT_STATUSES,
  TERMINALS,
} from '@/lib/flights/constants';
import {
  flightFormSchema,
  type FlightFormValues,
} from '@/lib/flights/schema';
import type { ActionResult } from '@/lib/flights/types';
import { cn } from '@/lib/utils';

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

export function FlightForm({
  mode,
  defaultValues,
  action,
  cancelHref,
}: {
  mode: 'create' | 'edit';
  defaultValues: FlightFormValues;
  action: (values: FlightFormValues) => Promise<ActionResult>;
  cancelHref: string;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FlightFormValues>({
    resolver: zodResolver(flightFormSchema),
    defaultValues,
    mode: 'onTouched',
  });

  const submitting = isPending || isSubmitting;

  function onSubmit(values: FlightFormValues) {
    setFormError(null);
    clearErrors();
    startTransition(async () => {
      const result = await action(values);
      if (result.ok) {
        toast.success(result.message);
        router.push(result.flightId ? `/flights/${result.flightId}` : cancelHref);
        router.refresh();
        return;
      }

      const fieldEntries = Object.entries(result.fieldErrors ?? []);
      fieldEntries.forEach(([field, message], index) => {
        if (!message) return;
        setError(
          field as keyof FlightFormValues,
          { type: 'server', message },
          { shouldFocus: index === 0 },
        );
      });
      if (result.code !== 'VALIDATION' || fieldEntries.length === 0) {
        setFormError(result.message);
      }
      toast.error(result.message);
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      aria-busy={submitting}
    >
      {formError && (
        <Alert variant="destructive">
          <div>
            <AlertTitle>Could not save flight</AlertTitle>
            <AlertDescription className="mt-1">{formError}</AlertDescription>
          </div>
        </Alert>
      )}

      <fieldset className="space-y-4" disabled={submitting}>
        <legend className="mb-2 text-xs font-bold tracking-[0.14em] text-sia-blue uppercase">
          Flight details
        </legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="flightNumber">Flight number</Label>
            <Input
              id="flightNumber"
              placeholder="SQ 186"
              autoComplete="off"
              aria-invalid={errors.flightNumber ? true : undefined}
              aria-describedby={errors.flightNumber ? 'flightNumber-error' : 'flightNumber-hint'}
              className="uppercase"
              {...register('flightNumber')}
            />
            <p id="flightNumber-hint" className="text-xs text-muted-foreground">
              SQ followed by 1–4 digits. Must be unique on the departure date.
            </p>
            <FieldError id="flightNumber-error" message={errors.flightNumber?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="aircraft">Aircraft</Label>
            <NativeSelect
              id="aircraft"
              aria-invalid={errors.aircraft ? true : undefined}
              aria-describedby={errors.aircraft ? 'aircraft-error' : undefined}
              {...register('aircraft')}
            >
              {AIRCRAFT_TYPES.map((aircraft) => (
                <option key={aircraft} value={aircraft}>
                  {aircraft}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="aircraft-error" message={errors.aircraft?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <NativeSelect
              id="status"
              aria-invalid={errors.status ? true : undefined}
              aria-describedby={errors.status ? 'status-error' : undefined}
              {...register('status')}
            >
              {FLIGHT_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="status-error" message={errors.status?.message} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4" disabled={submitting}>
        <legend className="mb-2 text-xs font-bold tracking-[0.14em] text-sia-blue uppercase">
          Route and schedule
        </legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="origin">Origin airport</Label>
            <NativeSelect
              id="origin"
              aria-invalid={errors.origin ? true : undefined}
              aria-describedby={errors.origin ? 'origin-error' : undefined}
              {...register('origin')}
            >
              {AIRPORTS.map((airport) => (
                <option key={airport.code} value={airport.code}>
                  {airport.code} · {airport.city}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="origin-error" message={errors.origin?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="destination">Destination airport</Label>
            <NativeSelect
              id="destination"
              aria-invalid={errors.destination ? true : undefined}
              aria-describedby={errors.destination ? 'destination-error' : undefined}
              {...register('destination')}
            >
              {AIRPORTS.map((airport) => (
                <option key={airport.code} value={airport.code}>
                  {airport.code} · {airport.city}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="destination-error" message={errors.destination?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="departureDate">Departure date</Label>
            <Input
              id="departureDate"
              type="date"
              aria-invalid={errors.departureDate ? true : undefined}
              aria-describedby={errors.departureDate ? 'departureDate-error' : undefined}
              {...register('departureDate')}
            />
            <FieldError id="departureDate-error" message={errors.departureDate?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="departureTime">Departure time</Label>
            <Input
              id="departureTime"
              type="time"
              aria-invalid={errors.departureTime ? true : undefined}
              aria-describedby={errors.departureTime ? 'departureTime-error' : undefined}
              {...register('departureTime')}
            />
            <FieldError id="departureTime-error" message={errors.departureTime?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="arrivalDate">Arrival date</Label>
            <Input
              id="arrivalDate"
              type="date"
              aria-invalid={errors.arrivalDate ? true : undefined}
              aria-describedby={errors.arrivalDate ? 'arrivalDate-error' : undefined}
              {...register('arrivalDate')}
            />
            <FieldError id="arrivalDate-error" message={errors.arrivalDate?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="arrivalTime">Arrival time</Label>
            <Input
              id="arrivalTime"
              type="time"
              aria-invalid={errors.arrivalTime ? true : undefined}
              aria-describedby={errors.arrivalTime ? 'arrivalTime-error' : undefined}
              {...register('arrivalTime')}
            />
            <FieldError id="arrivalTime-error" message={errors.arrivalTime?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="terminal">Terminal</Label>
            <NativeSelect
              id="terminal"
              aria-invalid={errors.terminal ? true : undefined}
              aria-describedby={errors.terminal ? 'terminal-error' : undefined}
              {...register('terminal')}
            >
              {TERMINALS.map((terminal) => (
                <option key={terminal} value={terminal}>
                  {terminal}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="terminal-error" message={errors.terminal?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gate">Gate</Label>
            <Input
              id="gate"
              placeholder="A12"
              autoComplete="off"
              aria-invalid={errors.gate ? true : undefined}
              aria-describedby={errors.gate ? 'gate-error' : undefined}
              className="uppercase"
              {...register('gate')}
            />
            <FieldError id="gate-error" message={errors.gate?.message} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4" disabled={submitting}>
        <legend className="mb-2 text-xs font-bold tracking-[0.14em] text-sia-blue uppercase">
          Operations and notifications
        </legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="delayMinutes">Delay minutes</Label>
            <Input
              id="delayMinutes"
              type="number"
              min={0}
              max={720}
              step={1}
              inputMode="numeric"
              aria-invalid={errors.delayMinutes ? true : undefined}
              aria-describedby={
                errors.delayMinutes ? 'delayMinutes-error' : 'delayMinutes-hint'
              }
              {...register('delayMinutes', { valueAsNumber: true })}
            />
            <p id="delayMinutes-hint" className="text-xs text-muted-foreground">
              Delayed flights need at least 15 minutes. Cancelled flights need 0.
            </p>
            <FieldError id="delayMinutes-error" message={errors.delayMinutes?.message} />
          </div>

          <div className="space-y-1.5 sm:col-span-1 lg:col-span-1">
            <span className="flex h-5 items-center text-sm leading-none font-semibold text-sia-navy">
              Passenger notifications
            </span>
            <Controller
              control={control}
              name="notifyPassengers"
              render={({ field }) => (
                <label
                  htmlFor="notifyPassengers"
                  className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-white px-3 py-2 text-sm"
                >
                  <input
                    id="notifyPassengers"
                    ref={field.ref}
                    name={field.name}
                    type="checkbox"
                    aria-describedby={errors.notifyPassengers ? 'notifyPassengers-error' : undefined}
                    checked={field.value}
                    onChange={(event) => field.onChange(event.target.checked)}
                    onBlur={field.onBlur}
                    className="size-4 cursor-pointer rounded border-input accent-sia-navy"
                  />
                  Send status updates to passengers
                </label>
              )}
            />
            <FieldError id="notifyPassengers-error" message={errors.notifyPassengers?.message} />
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
            <Label htmlFor="notes">Operations notes</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Optional note for the operations team"
              aria-invalid={errors.notes ? true : undefined}
              aria-describedby={errors.notes ? 'notes-error' : 'notes-hint'}
              {...register('notes')}
            />
            <p id="notes-hint" className="text-xs text-muted-foreground">
              Up to 500 characters.
            </p>
            <FieldError id="notes-error" message={errors.notes?.message} />
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
        <Link href={cancelHref} className={cn(buttonVariants({ variant: 'outline' }))}>
          Cancel
        </Link>
        <Button type="submit" variant="blue" disabled={submitting} aria-disabled={submitting}>
          {submitting ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <Save aria-hidden="true" />
          )}
          {submitting
            ? mode === 'create'
              ? 'Creating flight…'
              : 'Saving changes…'
            : mode === 'create'
              ? 'Create flight'
              : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
