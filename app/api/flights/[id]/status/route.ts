import { NextResponse } from 'next/server';
import { can } from '@/lib/auth/permissions';
import { getSession } from '@/lib/auth/session';
import { getFlight } from '@/lib/data/flights';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (!can(session.role, 'flight:read')) {
    return NextResponse.json({ error: 'You do not have permission to view flights.' }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const flight = await getFlight(id);
    if (!flight) {
      return NextResponse.json({ error: 'Flight not found.' }, { status: 404 });
    }
    return NextResponse.json(
      { flight, fetchedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[api/status] Failed to load live status for flight', id, error);
    return NextResponse.json({ error: 'Live status is unavailable.' }, { status: 502 });
  }
}
