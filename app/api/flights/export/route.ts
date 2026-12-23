import { NextResponse } from 'next/server';
import { can } from '@/lib/auth/permissions';
import { getSession } from '@/lib/auth/session';
import { listFlights } from '@/lib/data/flights';
import { flightsToCsv } from '@/lib/flights/csv';
import { parseFlightSearchParams } from '@/lib/flights/search-params';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', '/flights');
    return NextResponse.redirect(loginUrl);
  }
  if (!can(session.role, 'flight:export')) {
    return NextResponse.json(
      {
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to export flight data.',
        },
      },
      { status: 403 },
    );
  }

  const url = new URL(request.url);
  const parsed = parseFlightSearchParams(url.searchParams);

  try {
    const result = await listFlights({ ...parsed, page: 1, pageSize: 1000 });
    const csv = flightsToCsv(result.items);
    const filename = `flight-status-${new Date().toISOString().slice(0, 10)}.csv`;
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('[api/export] Failed to export flights', error);
    return NextResponse.json(
      { error: { code: 'SYSTEM_ERROR', message: 'Could not export flights right now.' } },
      { status: 502 },
    );
  }
}
