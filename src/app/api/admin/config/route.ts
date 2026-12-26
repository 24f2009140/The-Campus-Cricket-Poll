import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import {
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
} from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: 'UNAUTHORIZED', message: 'Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      poll_status?: unknown;
      results_visibility?: unknown;
      require_token?: unknown;
      start_time?: unknown;
      end_time?: unknown;
    };

    const supabase = getSupabaseAdmin();
    const poll = await fetchCricketPollBySlug(supabase, getActivePollSlug());
    if (!poll) {
      return NextResponse.json(
        { error: 'POLL_NOT_FOUND', message: 'Cricket poll not found.' },
        { status: 404 }
      );
    }

    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (body.poll_status === 'open' || body.poll_status === 'closed') {
      updatePayload.poll_status = body.poll_status;
    }
    if (
      body.results_visibility === 'after_vote' ||
      body.results_visibility === 'always_hidden' ||
      body.results_visibility === 'public'
    ) {
      updatePayload.results_visibility = body.results_visibility;
    }
    if (typeof body.require_token === 'boolean') {
      updatePayload.require_token = body.require_token;
    }
    if (body.start_time === null || typeof body.start_time === 'string') {
      updatePayload.start_time = body.start_time || null;
    }
    if (body.end_time === null || typeof body.end_time === 'string') {
      updatePayload.end_time = body.end_time || null;
    }

    const { data, error } = await supabase
      .from('cricket_polls')
      .update(updatePayload)
      .eq('id', poll.id)
      .select(
        'id, slug, title, poll_status, start_time, end_time, results_visibility, require_token, updated_at'
      )
      .single();

    if (error) throw error;
    return NextResponse.json({ config: data });
  } catch (err) {
    console.error('[admin/config] error:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to update poll configuration.' },
      { status: 500 }
    );
  }
}
