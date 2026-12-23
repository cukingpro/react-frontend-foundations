'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  ForbiddenError,
  NotFoundError,
  UnauthenticatedError,
  ValidationError,
} from '@/lib/api/errors';
import { can, type Permission } from '@/lib/auth/permissions';
import { getSession } from '@/lib/auth/session';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import {
  FLIGHT_STATUS_VALUES,
  getStatusLabel,
  type FlightStatus,
} from '@/lib/flights/constants';
import { normalizeFlightNumber } from '@/lib/flights/format';
import {
  DEFAULT_FLIGHT_VALUES,
  flightFormSchema,
  type FlightFormValues,
} from '@/lib/flights/schema';
import type {
  ActionFailure,
  ActionResult,
  FlightFormFieldErrors,
} from '@/lib/flights/types';
import {
  changeFlightStatus,
  createFlight,
  deleteFlight,
  updateFlight,
} from '@/lib/data/flights';

const FORM_FIELD_KEYS = new Set<string>(Object.keys(DEFAULT_FLIGHT_VALUES));

function collectFieldErrors(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): FlightFormFieldErrors {
  const fieldErrors: FlightFormFieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && FORM_FIELD_KEYS.has(key)) {
      const field = key as keyof FlightFormValues;
      if (!fieldErrors[field]) fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}

function mapBackendFieldErrors(
  fieldErrors: Record<string, string> | undefined,
): FlightFormFieldErrors | undefined {
  if (!fieldErrors) return undefined;
  const mapped: FlightFormFieldErrors = {};
  for (const [key, message] of Object.entries(fieldErrors)) {
    if (FORM_FIELD_KEYS.has(key)) {
      mapped[key as keyof FlightFormValues] = message;
    }
  }
  return Object.keys(mapped).length > 0 ? mapped : undefined;
}

function normalizeFormValues(values: FlightFormValues): FlightFormValues {
  return {
    ...values,
    flightNumber: normalizeFlightNumber(values.flightNumber),
    gate: values.gate.toUpperCase(),
  };
}

async function requireActionPermission(
  nextPath: string,
  permission: Permission,
): Promise<{ ok: true; userId: string } | { ok: false; failure: ActionFailure }> {
  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(sanitizeNextPath(nextPath))}`);
  }
  if (!can(session.role, permission)) {
    return {
      ok: false,
      failure: {
        ok: false,
        code: 'FORBIDDEN',
        message: 'You do not have permission to perform this action.',
      },
    };
  }
  return { ok: true, userId: session.userId };
}

function failureFromError(error: unknown, context: string): ActionFailure {
  if (error instanceof ValidationError) {
    return {
      ok: false,
      code: 'VALIDATION',
      message: error.message,
      fieldErrors: mapBackendFieldErrors(error.fieldErrors),
    };
  }
  if (error instanceof ForbiddenError) {
    return { ok: false, code: 'FORBIDDEN', message: error.message };
  }
  if (error instanceof NotFoundError) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: 'This flight no longer exists. It may have been deleted by another user.',
    };
  }
  if (error instanceof UnauthenticatedError) {
    console.error(`[actions] Backend rejected server credentials while trying to ${context}`);
    return {
      ok: false,
      code: 'UNKNOWN',
      message: 'We could not verify the service connection. Please try again.',
    };
  }
  console.error(`[actions] Failed to ${context}`, error);
  return {
    ok: false,
    code: 'UNKNOWN',
    message: 'Something went wrong. Please try again.',
  };
}

export async function createFlightAction(input: FlightFormValues): Promise<ActionResult> {
  const auth = await requireActionPermission('/flights/new', 'flight:create');
  if (!auth.ok) return auth.failure;

  const parsed = flightFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'VALIDATION',
      message: 'Please fix the highlighted fields.',
      fieldErrors: collectFieldErrors(parsed.error.issues),
    };
  }

  try {
    const created = await createFlight(normalizeFormValues(parsed.data));
    revalidatePath('/flights');
    return {
      ok: true,
      message: `Flight ${created.flightNumber} was created.`,
      flightId: created.id,
    };
  } catch (error) {
    return failureFromError(error, 'create a flight');
  }
}

export async function updateFlightAction(
  id: string,
  input: FlightFormValues,
): Promise<ActionResult> {
  const auth = await requireActionPermission(`/flights/${id}/edit`, 'flight:update');
  if (!auth.ok) return auth.failure;

  const parsed = flightFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'VALIDATION',
      message: 'Please fix the highlighted fields.',
      fieldErrors: collectFieldErrors(parsed.error.issues),
    };
  }

  try {
    const updated = await updateFlight(id, normalizeFormValues(parsed.data));
    revalidatePath('/flights');
    revalidatePath(`/flights/${id}`);
    return {
      ok: true,
      message: `Flight ${updated.flightNumber} was updated.`,
      flightId: updated.id,
    };
  } catch (error) {
    return failureFromError(error, 'update a flight');
  }
}

export async function deleteFlightAction(id: string): Promise<ActionResult> {
  const auth = await requireActionPermission(`/flights/${id}`, 'flight:delete');
  if (!auth.ok) return auth.failure;

  try {
    await deleteFlight(id);
    revalidatePath('/flights');
    return { ok: true, message: 'The flight was deleted.' };
  } catch (error) {
    return failureFromError(error, 'delete a flight');
  }
}

export async function updateFlightStatusAction(
  id: string,
  status: FlightStatus,
): Promise<ActionResult> {
  const auth = await requireActionPermission(`/flights/${id}`, 'flight:status');
  if (!auth.ok) return auth.failure;

  if (!(FLIGHT_STATUS_VALUES as readonly string[]).includes(status)) {
    return { ok: false, code: 'VALIDATION', message: 'Choose a valid flight status.' };
  }

  try {
    const updated = await changeFlightStatus(id, status);
    revalidatePath('/flights');
    revalidatePath(`/flights/${id}`);
    return {
      ok: true,
      message: `Flight ${updated.flightNumber} is now ${getStatusLabel(updated.status)}.`,
      flightId: updated.id,
    };
  } catch (error) {
    return failureFromError(error, 'change flight status');
  }
}
