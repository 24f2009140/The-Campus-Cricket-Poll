import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import {
  fetchCricketAggregateResults,
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
} from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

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
        { error: 'POLL_NOT_FOUND', message: 'Cricket poll not found.' },
        { status: 404 }
      );
    }

    const results = await fetchCricketAggregateResults(supabase, poll);

    const csvLines = [
      'metric,value',
      `poll_slug,${poll.slug}`,
      `YES_votes,${results.counts.YES}`,
      `NO_votes,${results.counts.NO}`,
      `TOTAL_votes,${results.totalVotes}`,
      `YES_percentage,${results.percentages.YES}`,
      `NO_percentage,${results.percentages.NO}`,
      `updated_at,${results.updatedAt}`,
    ];

    return new NextResponse(csvLines.join('\n') + '\n', {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${poll.slug}-aggregate.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[admin/export] error:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to export aggregate results.' },
      { status: 500 }
    );
  }
}
