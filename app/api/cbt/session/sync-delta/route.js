import redis from '@/utils/redis';

export const dynamic = 'force-dynamic';

const SESSION_KEY_REGEX = /^cbt:session:[^:]+:[^:]+$/;

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { session_id, instance_id, delta, active_question_index } = body;

    if (typeof session_id !== 'string' || !SESSION_KEY_REGEX.test(session_id) || typeof instance_id !== 'string' || !instance_id) {
      return Response.json({ success: false, error: 'BAD_REQUEST', message: 'Valid session_id and instance_id are required' }, { status: 400 });
    }

    // 1. Fetch current active lease from Redis
    const sessionMeta = await redis.hmget(session_id, 'active_instance_id', 'status', 'expires_at');
    const activeInstanceId = sessionMeta?.active_instance_id;
    const status = sessionMeta?.status;

    if (!status || !activeInstanceId) {
      return Response.json({ success: false, error: 'NOT_FOUND', message: 'Session not found or expired.' }, { status: 404 });
    }

    if (status !== 'IN_PROGRESS') {
      return Response.json({ success: false, error: 'SESSION_TERMINATED', message: 'Test has already been submitted.' }, { status: 410 });
    }

    // 2. Concurrency & Lease Check: instance_id must match active_instance_id
    if (activeInstanceId !== instance_id) {
      return Response.json(
        {
          success: false,
          error: 'SESSION_REVOKED',
          message: 'Exam was transferred to another device. You cannot continue this test simultaneously.',
        },
        { status: 409 }
      );
    }

    // 3. Write delta fields to Redis (strictly q_* question answer keys)
    const updates = {
      last_heartbeat: Date.now(),
    };

    if (delta && typeof delta === 'object' && !Array.isArray(delta)) {
      for (const [key, val] of Object.entries(delta)) {
        if (!key.startsWith('q_')) continue;
        updates[key] = typeof val === 'string' ? val : JSON.stringify(val);
      }
    }

    if (typeof active_question_index === 'number' && active_question_index >= 0) {
      updates.active_question_index = active_question_index;
    }

    await redis.hset(session_id, updates);

    return Response.json({ success: true, updated_at: Date.now() });
  } catch (error) {
    console.error('Failed to sync CBT delta:', error);
    return Response.json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to sync delta: ' + error.message }, { status: 500 });
  }
}
