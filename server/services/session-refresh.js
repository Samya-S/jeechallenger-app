import { attachServiceToken } from './internal-token.js';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'https://backend-api.jeechallenger.com';
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const REFRESH_TOKEN_MAX_AGE = 30 * 24 * 60 * 60;

/**
 * Returns whole seconds remaining until the next 00:00:00 IST.
 * Matches the Go backend's NextMidnightIST access token expiry.
 */
export function getSecondsUntilMidnightIST(nowMs = Date.now()) {
  const istNowMs = nowMs + IST_OFFSET_MS;
  const msIntoISTDay = ((istNowMs % DAY_MS) + DAY_MS) % DAY_MS;
  const remainingMs = DAY_MS - msIntoISTDay;
  return Math.max(1, Math.floor(remainingMs / 1000));
}

/**
 * Builds forwarded client telemetry + internal service auth headers for Go /auth/* calls.
 * @param {Headers} reqHeaders
 * @returns {Headers}
 */
export function buildBackendAuthHeaders(reqHeaders) {
  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  const clientIp =
    reqHeaders?.get?.('cf-connecting-ip') ||
    reqHeaders?.get?.('x-forwarded-for')?.split(',')[0]?.trim() ||
    reqHeaders?.get?.('x-real-ip') ||
    '';
  const userAgent = reqHeaders?.get?.('user-agent') || '';
  const clientCity = reqHeaders?.get?.('cf-ipcity') || reqHeaders?.get?.('x-vercel-ip-city') || '';
  const clientCountry = reqHeaders?.get?.('cf-ipcountry') || reqHeaders?.get?.('x-vercel-ip-country') || '';

  if (clientIp) headers.set('X-Client-IP', clientIp);
  if (userAgent) headers.set('User-Agent', userAgent);
  if (clientCity) headers.set('X-Client-City', clientCity);
  if (clientCountry) headers.set('X-Client-Country', clientCountry);

  attachServiceToken(headers, 'backend-service');
  return headers;
}

/**
 * Exchanges a 30-day refresh token for a fresh daily IST access JWT via Go backend.
 * Returns { status: 'ok', token } | { status: 'invalid' } | { status: 'error' }.
 * @param {string} refreshToken
 * @param {Headers} reqHeaders
 */
export async function refreshStudentAccessToken(refreshToken, reqHeaders) {
  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
      method: 'POST',
      headers: buildBackendAuthHeaders(reqHeaders),
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    });

    if (res.status === 401 || res.status === 400) {
      return { status: 'invalid' };
    }
    if (!res.ok) {
      console.error('[auth-refresh] Go backend responded with', res.status);
      return { status: 'error' };
    }

    const data = await res.json();
    if (!data?.token) {
      return { status: 'error' };
    }
    return { status: 'ok', token: data.token };
  } catch (err) {
    console.error('[auth-refresh] Network error contacting Go /auth/refresh:', err);
    return { status: 'error' };
  }
}

/**
 * Revokes a device refresh token session on Go backend (best-effort on logout).
 * @param {string} refreshToken
 * @param {Headers} reqHeaders
 */
export async function revokeStudentRefreshToken(refreshToken, reqHeaders) {
  if (!refreshToken) return;
  try {
    await fetch(`${BACKEND_API_URL}/auth/logout`, {
      method: 'POST',
      headers: buildBackendAuthHeaders(reqHeaders),
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    });
  } catch (err) {
    console.error('[auth-logout] Network error revoking refresh token:', err);
  }
}
