import { NextResponse } from 'next/server';
import {
  fetchCricketAggregateResults,
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
  verifyReceiptToken,
} from '@/lib/supabaseAdmin';
import { isValidPollSlug, normalizePollSlug } from '@/lib/validation';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
};

function extractToken(req: Request): string {
  const auth = req.headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const custom = req.headers.get('x-vote-receipt');
  if (custom) return custom.trim();
  return '';
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const paramSlug = url.searchParams.get('poll');
    const pollSlug = paramSlug ? normalizePollSlug(paramSlug) : getActivePollSlug();

    if (!isValidPollSlug(pollSlug)) {
      return NextResponse.json(
        { error: 'INVALID_POLL_SLUG', message: 'Invalid poll identifier.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const poll = await fetchCricketPollBySlug(supabase, pollSlug);

    if (!poll) {
      return NextResponse.json(
        { error: 'POLL_NOT_FOUND', message: 'Cricket poll not found.' },
        { status: 404 }
      );
    }

    if (poll.results_visibility === 'always_hidden') {
      return NextResponse.json(
        {
          error: 'RESULTS_HIDDEN',
          message: 'Results are currently hidden by the organizer.',
        },
        { status: 403 }
      );
    }

    if (poll.results_visibility === 'after_vote') {
      const token = extractToken(req);
      if (!token) {
        return NextResponse.json(
          {
            error: 'RESULTS_LOCKED',
            message: 'Cast your vote first to unlock the scoreboard.',
          },
          { status: 403 }
        );
      }

      const verified = verifyReceiptToken(token);
      if (!verified || verified.pollSlug !== poll.slug) {
        return NextResponse.json(
          {
            error: 'INVALID_RECEIPT',
            message: 'Valid vote receipt required to access results.',
          },
          { status: 403 }
        );
      }

      const { data: existing, error } = await supabase
        .from('cricket_votes')
        .select('id')
        .eq('poll_id', poll.id)
        .eq('roll_number', verified.rollNumber)
        .maybeSingle();

      if (error) {
        console.error('[results] cricket_votes check failed:', error);
        return NextResponse.json(
          {
            error: 'DATABASE_ERROR',
            message: 'Could not verify vote status right now.',
          },
          { status: 500 }
        );
      }

      if (!existing) {
        return NextResponse.json(
          {
            error: 'RESULTS_LOCKED',
            message: 'Results are only visible after voting.',
          },
          { status: 403 }
        );
      }
    }

    const results = await fetchCricketAggregateResults(supabase, poll);
    return NextResponse.json(results, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error('[results] Unexpected error:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to load scoreboard.' },
      { status: 500 }
    );
  }
}
