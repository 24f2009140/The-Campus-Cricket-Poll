import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import {
  fetchCricketAggregateResults,
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
} from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: 'UNAUTHORIZED', message: 'Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const poll = await fetchCricketPollBySlug(supabase, getActivePollSlug());

    if (!poll) {
      return NextResponse.json(
        {
          error: 'POLL_NOT_FOUND',
          message: `Cricket poll "${getActivePollSlug()}" not found. Run supabase/migrations/20261227000000_create_cricket_poll_tables.sql first.`,
        },
        { status: 404 }
      );
    }

    const [results, studentsTotal, studentsUsed] = await Promise.all([
      fetchCricketAggregateResults(supabase, poll),
      supabase
        .from('cricket_students')
        .select('id', { count: 'exact', head: true })
        .eq('poll_id', poll.id),
      supabase
        .from('cricket_students')
        .select('id', { count: 'exact', head: true })
        .eq('poll_id', poll.id)
        .eq('token_used', true),
    ]);

    if (studentsTotal.error) throw studentsTotal.error;
    if (studentsUsed.error) throw studentsUsed.error;

    return NextResponse.json(
      {
        config: {
          id: poll.id,
          slug: poll.slug,
          title: poll.title,
          poll_status: poll.poll_status,
          start_time: poll.start_time,
          end_time: poll.end_time,
          results_visibility: poll.results_visibility,
          require_token: poll.require_token,
          updated_at: poll.updated_at,
        },
        results,
        students: {
          total: studentsTotal.count ?? 0,
          used: studentsUsed.count ?? 0,
          remaining: Math.max(0, (studentsTotal.count ?? 0) - (studentsUsed.count ?? 0)),
        },
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  } catch (err) {
    console.error('[admin/overview] error:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to load admin overview.' },
      { status: 500 }
    );
  }
}
