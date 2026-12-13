import { NextResponse } from 'next/server';
import { attachServiceToken } from '@/server/services/internal-token';

export const dynamic = 'force-dynamic';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'https://backend-api.jeechallenger.com';

const ALLOWED_PLATFORMS = new Set(['android', 'ios', 'desktop']);
const ALLOWED_EVENTS = {
  prompt_available: null,
  install_click: new Set(['accepted', 'dismissed']),
  installed: null,
  session_mode: new Set(['standalone', 'browser']),
};

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
    }

    const { event, platform, outcome } = body;
    if (!ALLOWED_PLATFORMS.has(platform) || !(event in ALLOWED_EVENTS)) {
      return NextResponse.json({ success: false, error: 'Invalid PWA event payload' }, { status: 400 });
    }

    const allowedOutcomes = ALLOWED_EVENTS[event];
    if (allowedOutcomes && !allowedOutcomes.has(outcome)) {
      return NextResponse.json({ success: false, error: 'Invalid PWA event outcome' }, { status: 400 });
    }

    const headers = new Headers({ 'Content-Type': 'application/json' });
    attachServiceToken(headers, 'backend-service');

    const response = await fetch(`${BACKEND_API_URL}/pwa/events`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ event, platform, ...(outcome ? { outcome } : {}) }),
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json({ success: false }, { status: response.status });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[PWA Events BFF] Failed to record event:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
