import { NextResponse } from 'next/server';
import { parseCookieHeader, verifyUserToken } from '@/lib/token';
import {
  getSecondsUntilMidnightIST,
  refreshStudentAccessToken,
} from '@/server/services/session-refresh';

const AUTH_BYPASS_PREFIXES = [
  '/api/auth/signin',
  '/api/auth/callback',
  '/api/auth/logout',
  '/api/pyqs/revalidate',
  '/api/cbt/session/sync-delta',
];

function serializeCookies(cookiesMap) {
  return Object.entries(cookiesMap)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('; ');
}

function clearAuthCookiesResponse(request, isProd, { clearRefresh = false } = {}) {
  const cookiesMap = parseCookieHeader(request.headers.get('cookie'));
  delete cookiesMap.user_session;
  if (clearRefresh) {
    delete cookiesMap.refresh_token;
  }

  const requestHeaders = new Headers(request.headers);
  const serialized = serializeCookies(cookiesMap);
  if (serialized) {
    requestHeaders.set('cookie', serialized);
  } else {
    requestHeaders.delete('cookie');
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const expiredCookieOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  };

  response.cookies.set('user_session', '', expiredCookieOpts);
  if (clearRefresh) {
    response.cookies.set('refresh_token', '', expiredCookieOpts);
  }

  return response;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/question/') || pathname.startsWith('/paper/')) {
    const ua = request.headers.get('user-agent') || 'unknown';
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || request.headers.get('x-real-ip') || 'unknown';
    console.log(`[Visitor] ${pathname} | IP: ${ip} | UA: ${ua}`);
  }

  if (AUTH_BYPASS_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  const refreshToken = request.cookies.get('refresh_token')?.value;
  const accessToken = request.cookies.get('user_session')?.value;
  const isProd = process.env.NODE_ENV === 'production';

  if (!refreshToken) {
    if (accessToken) {
      return clearAuthCookiesResponse(request, isProd);
    }
    return NextResponse.next();
  }

  if (accessToken && verifyUserToken(accessToken)) {
    return NextResponse.next();
  }

  const result = await refreshStudentAccessToken(refreshToken, request.headers);

  if (result.status === 'ok') {
    const cookiesMap = parseCookieHeader(request.headers.get('cookie'));
    cookiesMap.user_session = result.token;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('cookie', serializeCookies(cookiesMap));

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });

    response.cookies.set('user_session', result.token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: getSecondsUntilMidnightIST(),
    });

    return response;
  }

  if (result.status === 'invalid') {
    return clearAuthCookiesResponse(request, isProd, { clearRefresh: true });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|woff2?|ttf|xml|txt)$).*)',
  ],
};
