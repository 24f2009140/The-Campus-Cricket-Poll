import { NextResponse } from 'next/server';
import {
  createReceiptToken,
  evaluatePollWindow,
  fetchCricketAggregateResults,
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
} from '@/lib/supabaseAdmin';
import {
  isValidChoice,
  isValidPollSlug,
  isValidRollNumber,
  normalizePollSlug,
  normalizeRollNumber,
} from '@/lib/validation';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      rollNumber?: unknown;
      pollSlug?: unknown;
    };

    const pollSlug = body.pollSlug ? normalizePollSlug(body.pollSlug) : getActivePollSlug();
    const rollNumber = normalizeRollNumber(body.rollNumber);

    if (!isValidPollSlug(pollSlug)) {
      return NextResponse.json(
        { error: 'INVALID_POLL_SLUG', message: 'Invalid poll identifier.' },
        { status: 400 }
      );
    }

    if (!rollNumber) {
      return NextResponse.json(
        { error: 'MISSING_ROLL_NUMBER', message: 'Roll number is required.' },
        { status: 400 }
      );
    }

    if (!isValidRollNumber(rollNumber)) {
      return NextResponse.json(
        {
          error: 'INVALID_ROLL_NUMBER',
          message:
            'Invalid roll number format. Allowed years: 24, 25, 26; section: 1 or 5; branch codes: 66, 05, 01, 03, 25, 02; roll: 01-71.',
        },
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

    const pollWindow = evaluatePollWindow(poll);

    const { data: existingVote, error: voteError } = await supabase
      .from('cricket_votes')
      .select('choice, created_at')
      .eq('poll_id', poll.id)
      .eq('roll_number', rollNumber)
      .maybeSingle();

    if (voteError) {
      console.error('[check-status] cricket_votes lookup failed:', voteError);
      return NextResponse.json(
        {
          error: 'DATABASE_ERROR',
          message: 'Unable to verify roll number right now. Please try again.',
        },
        { status: 500 }
      );
    }

    if (existingVote && isValidChoice(existingVote.choice)) {
      const receiptToken = createReceiptToken(poll.slug, rollNumber, existingVote.choice);
      const results =
        poll.results_visibility === 'always_hidden'
          ? null
          : await fetchCricketAggregateResults(supabase, poll);

      return NextResponse.json({
        hasVoted: true,
        pollStatus: pollWindow.isOpen ? 'open' : 'closed',
        choice: existingVote.choice,
        votedAt: existingVote.created_at,
        receiptToken,
        results,
      });
    }

    if (!pollWindow.isOpen) {
      return NextResponse.json(
        {
          error: pollWindow.reason ?? 'POLL_CLOSED',
          message:
            pollWindow.reason === 'POLL_NOT_STARTED'
              ? 'Voting has not started yet. Check back soon, mama!'
              : 'Voting is currently closed.',
        },
        { status: 403 }
      );
    }

    // Never leak results before the student votes
    return NextResponse.json({
      hasVoted: false,
      pollStatus: 'open',
    });
  } catch (err) {
    console.error('[check-status] Unexpected error:', err);
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Something went wrong on the server. Please try again.',
      },
      { status: 500 }
    );
  }
}
