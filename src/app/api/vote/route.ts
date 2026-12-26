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
      choice?: unknown;
      pollSlug?: unknown;
    };

    const pollSlug = body.pollSlug ? normalizePollSlug(body.pollSlug) : getActivePollSlug();
    const rollNumber = normalizeRollNumber(body.rollNumber);
    const choice = body.choice;

    if (!isValidPollSlug(pollSlug)) {
      return NextResponse.json(
        { error: 'INVALID_POLL_SLUG', message: 'Invalid poll identifier.' },
        { status: 400 }
      );
    }

    if (!rollNumber || !choice) {
      return NextResponse.json(
        {
          error: 'MISSING_FIELDS',
          message: 'Roll number and vote choice are required.',
        },
        { status: 400 }
      );
    }

    if (!isValidRollNumber(rollNumber)) {
      return NextResponse.json(
        {
          error: 'INVALID_ROLL_NUMBER',
          message:
            'Invalid roll number. Expected YYVD(1|5)AXXXX with year 24-26, valid branch code, and roll 01-71.',
        },
        { status: 400 }
      );
    }

    if (!isValidChoice(choice)) {
      return NextResponse.json(
        {
          error: 'INVALID_CHOICE',
          message: 'Vote choice must be either YES or NO.',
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
    if (!pollWindow.isOpen) {
      return NextResponse.json(
        {
          error: pollWindow.reason ?? 'POLL_CLOSED',
          message:
            pollWindow.reason === 'POLL_NOT_STARTED'
              ? 'Voting has not started yet.'
              : 'Voting is currently closed.',
        },
        { status: 403 }
      );
    }

    // Atomic insert guarded by PostgreSQL UNIQUE(poll_id, roll_number) constraint — exact CinePoll model
    const { data: inserted, error: insertError } = await supabase
      .from('cricket_votes')
      .insert({
        poll_id: poll.id,
        roll_number: rollNumber,
        choice,
      })
      .select('choice, created_at')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        const { data: existing, error: fetchError } = await supabase
          .from('cricket_votes')
          .select('choice, created_at')
          .eq('poll_id', poll.id)
          .eq('roll_number', rollNumber)
          .maybeSingle();

        if (fetchError || !existing || !isValidChoice(existing.choice)) {
          return NextResponse.json(
            {
              error: 'ALREADY_VOTED',
              message: 'This roll number has already voted. Votes are permanent.',
            },
            { status: 409 }
          );
        }

        const receiptToken = createReceiptToken(poll.slug, rollNumber, existing.choice);
        const results =
          poll.results_visibility === 'always_hidden'
            ? null
            : await fetchCricketAggregateResults(supabase, poll);

        return NextResponse.json(
          {
            error: 'ALREADY_VOTED',
            message: 'This roll number has already voted. Votes are permanent and cannot be changed.',
            choice: existing.choice,
            votedAt: existing.created_at,
            receiptToken,
            results,
          },
          { status: 409 }
        );
      }

      console.error('[vote] cricket_votes insert error:', insertError);
      return NextResponse.json(
        {
          error: 'VOTE_FAILED',
          message: 'Could not record your vote right now. Please try again.',
        },
        { status: 500 }
      );
    }

    const recordedChoice = isValidChoice(inserted.choice) ? inserted.choice : choice;
    const receiptToken = createReceiptToken(poll.slug, rollNumber, recordedChoice);
    const results =
      poll.results_visibility === 'always_hidden'
        ? null
        : await fetchCricketAggregateResults(supabase, poll);

    return NextResponse.json(
      {
        status: 'recorded',
        choice: recordedChoice,
        votedAt: inserted.created_at,
        receiptToken,
        results,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[vote] Unexpected error:', err);
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Unexpected server error while recording your vote.',
      },
      { status: 500 }
    );
  }
}
