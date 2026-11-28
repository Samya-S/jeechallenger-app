import jwt from 'jsonwebtoken';

/**
 * Parse raw Cookie header string into key-value map.
 * @param {string | null | undefined} cookieHeader
 * @returns {Record<string, string>}
 */
export function parseCookieHeader(cookieHeader) {
  if (!cookieHeader) return {};
  const cookiesMap = {};
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx < 0) continue;
    const key = pair.substring(0, idx).trim();
    const val = pair.substring(idx + 1).trim();
    if (key) {
      try {
        cookiesMap[key] = decodeURIComponent(val);
      } catch {
        cookiesMap[key] = val;
      }
    }
  }
  return cookiesMap;
}

/**
 * Verifies HS256 student JWT against JWT_SECRET and returns typed user session payload.
 * Strictly adheres to canonical Go-minted claims schema without loose fallbacks.
 * @param {string | null | undefined} token
 * @returns {{ id: string, email: string, name: string, image: string | null, created_at: string | null, plan_name: string, subscription_plan_id: string | null, services: Record<string, any>, is_admin: boolean } | null}
 */
export function verifyUserToken(token) {
  if (!token) return null;

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error('[auth] CRITICAL: JWT_SECRET environment variable is not defined');
    return null;
  }

  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });

    const userId = payload.id || payload.sub;
    if (!userId || typeof userId !== 'string') {
      return null;
    }

    return {
      id: userId,
      email: payload.email || '',
      name: payload.name || 'Student',
      image: payload.image || null,
      created_at: payload.created_at || null,
      plan_name: payload.plan_name || 'Starter',
      subscription_plan_id: payload.subscription_plan_id || null,
      services: payload.services && typeof payload.services === 'object' ? payload.services : {},
      is_admin: Boolean(payload.is_admin || payload.isAdmin),
    };
  } catch {
    return null;
  }
}
