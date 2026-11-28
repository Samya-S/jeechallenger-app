import { NextResponse } from 'next/server';
import { revokeStudentRefreshToken } from '@/server/services/session-refresh';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const refreshToken = req.cookies?.get('refresh_token')?.value;
  if (refreshToken) {
    await revokeStudentRefreshToken(refreshToken, req.headers);
  }

  const response = NextResponse.json({ success: true });
  const isProd = process.env.NODE_ENV === 'production';

  response.cookies.set('user_session', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  response.cookies.set('refresh_token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return response;
}
