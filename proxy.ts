import { NextResponse, type NextRequest } from 'next/server';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/token';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? verifySessionToken(token) : null;
  const isLoginRoute = pathname === '/login';

  if (!session && !isLoginRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = '';
    loginUrl.searchParams.set('next', sanitizeNextPath(`${pathname}${search}`));
    return NextResponse.redirect(loginUrl);
  }

  if (session && isLoginRoute) {
    const flightsUrl = request.nextUrl.clone();
    flightsUrl.pathname = '/flights';
    flightsUrl.search = '';
    return NextResponse.redirect(flightsUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images|api).*)'],
};
